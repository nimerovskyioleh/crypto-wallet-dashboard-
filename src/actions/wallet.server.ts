"use server";

import { ethers } from "ethers";
import { revalidatePath } from "next/cache";
import {
  getBalanceHistory,
  recordBalanceChange,
} from "@/lib/balanceHistory.server";
import { getCachedData, invalidateWalletCache } from "@/lib/cache.server";
import { buildTxUrl, getWallet } from "@/lib/ethers.server";
import {
  getEthBalance,
  getEthPrice,
  getTransactionHistory,
} from "@/lib/etherscan.server";
import type {
  ChartData,
  ChartDataPoint,
  ChartDataResult,
  RefreshResult,
  TimeFilter,
  TransactionResult,
  WalletSnapshot,
  WalletSnapshotResult,
  WithdrawRequest,
} from "@/types";

const WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_ADDRESS || "";

export async function getWalletSnapshotAction(
  publicKey: string,
  options?: { force?: boolean },
): Promise<WalletSnapshotResult> {
  const address = publicKey || WALLET_ADDRESS;

  if (!address) {
    return {
      success: false,
      error: "No wallet address provided",
    };
  }

  try {
    const data = await getCachedData<WalletSnapshot>(
      "wallet-snapshot",
      address,
      async () => {
        const [balanceWei, ethPrice] = await Promise.all([
          getEthBalance(address),
          getEthPrice(),
        ]);

        const balanceEth = Number.parseFloat(ethers.formatEther(balanceWei));
        const balanceUsd = balanceEth * ethPrice;

        return {
          address,
          balanceEth,
          balanceWei: BigInt(balanceWei),
          balanceUsd,
          ethPrice,
          updatedAt: Date.now(),
          cached: false,
        };
      },
      { force: options?.force },
    );

    const result: WalletSnapshot = {
      ...data,
      cached: data.updatedAt !== Date.now(),
    };

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("getWalletSnapshotAction error:", error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to get wallet snapshot",
    };
  }
}

export async function refreshWalletSnapshotAction(
  publicKey: string,
  _options?: { force?: boolean },
): Promise<RefreshResult> {
  const address = publicKey || WALLET_ADDRESS;

  if (!address) {
    return {
      success: false,
      error: "No wallet address provided",
    };
  }

  try {
    const previousResult = await getWalletSnapshotAction(address);
    const previousBalance = previousResult.data?.balanceEth ?? 0;

    await invalidateWalletCache(address);

    const freshResult = await getWalletSnapshotAction(address, { force: true });

    if (!freshResult.success || !freshResult.data) {
      return {
        success: false,
        error: freshResult.error || "Failed to fetch fresh balance",
      };
    }

    const currentBalance = freshResult.data.balanceEth;
    const balanceChange = currentBalance - previousBalance;

    if (Math.abs(balanceChange) > 0.000001) {
      await recordBalanceChange(address, previousBalance, currentBalance);
    }

    revalidatePath("/");

    let txHash: string | undefined;
    let explorerUrl: string | undefined;

    if (balanceChange > 0) {
      try {
        const recentTxs = await getTransactionHistory(address, 1, 5);
        const incomingTx = recentTxs.find(
          (tx) =>
            tx.to.toLowerCase() === address.toLowerCase() &&
            Number.parseFloat(ethers.formatEther(tx.value)) > 0,
        );
        if (incomingTx) {
          txHash = incomingTx.hash;
          explorerUrl = buildTxUrl(incomingTx.hash);
        }
      } catch {}

      return {
        success: true,
        previousBalance,
        currentBalance,
        balanceChange,
        txHash,
        explorerUrl,
        message: `Deposit detected: +${balanceChange.toFixed(6)} ETH`,
      };
    }

    return {
      success: true,
      previousBalance,
      currentBalance,
      balanceChange: 0,
      message:
        "No new deposit detected yet. It may take 15-60 seconds. Try again.",
    };
  } catch (error) {
    console.error("refreshWalletSnapshotAction error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to refresh wallet",
    };
  }
}

export async function withdrawEthAction(
  request: WithdrawRequest,
): Promise<TransactionResult> {
  const { to, amountEth, publicKey } = request;

  if (!to || !ethers.isAddress(to)) {
    return {
      success: false,
      error: "Invalid recipient address",
    };
  }

  const amount = Number.parseFloat(amountEth);
  if (Number.isNaN(amount) || amount <= 0) {
    return {
      success: false,
      error: "Invalid amount",
    };
  }

  const serverAddress = WALLET_ADDRESS.toLowerCase();
  if (to.toLowerCase() === serverAddress) {
    return {
      success: false,
      error: "Cannot withdraw to the same wallet address",
    };
  }

  try {
    const wallet = getWallet();
    const amountWei = ethers.parseEther(amountEth);

    const balance = await wallet.provider?.getBalance(wallet.address);
    if (!balance) {
      return {
        success: false,
        error: "Could not get wallet balance",
      };
    }

    const gasEstimate = await wallet.estimateGas({
      to,
      value: amountWei,
    });

    const feeData = await wallet.provider?.getFeeData();
    const maxFee = feeData?.maxFeePerGas ?? feeData?.gasPrice ?? BigInt(0);
    const totalRequired = amountWei + gasEstimate * maxFee;

    if (balance < totalRequired) {
      const available = ethers.formatEther(balance);
      return {
        success: false,
        error: `Insufficient balance. Available: ${Number.parseFloat(available).toFixed(6)} ETH`,
      };
    }

    const oldSnapshot = await getWalletSnapshotAction(
      publicKey || WALLET_ADDRESS,
    );
    const oldBalance = oldSnapshot.data?.balanceEth ?? 0;

    const tx = await wallet.sendTransaction({
      to,
      value: amountWei,
    });

    const receipt = await tx.wait(1);

    if (!receipt || receipt.status === 0) {
      return {
        success: false,
        error: "Transaction failed",
        hash: tx.hash,
        explorerUrl: buildTxUrl(tx.hash),
      };
    }

    await invalidateWalletCache(publicKey || WALLET_ADDRESS);

    const newSnapshot = await getWalletSnapshotAction(
      publicKey || WALLET_ADDRESS,
      { force: true },
    );
    const newBalance = newSnapshot.data?.balanceEth ?? 0;

    if (Math.abs(oldBalance - newBalance) > 0.000001) {
      await recordBalanceChange(
        publicKey || WALLET_ADDRESS,
        oldBalance,
        newBalance,
      );
    }

    revalidatePath("/");

    return {
      success: true,
      hash: tx.hash,
      explorerUrl: buildTxUrl(tx.hash),
    };
  } catch (error) {
    console.error("withdrawEthAction error:", error);

    let errorMessage = "Transaction failed";
    if (error instanceof Error) {
      if (error.message.includes("insufficient funds")) {
        errorMessage = "Insufficient funds for gas";
      } else if (error.message.includes("nonce")) {
        errorMessage = "Transaction nonce error. Please try again.";
      } else if (error.message.includes("replacement fee")) {
        errorMessage = "Transaction underpriced. Please try again.";
      } else {
        errorMessage = error.message;
      }
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

export async function getChartAction(
  publicKey: string,
  range: TimeFilter,
): Promise<ChartDataResult> {
  const address = publicKey || WALLET_ADDRESS;

  if (!address) {
    return {
      success: false,
      error: "No wallet address provided",
    };
  }

  try {
    const snapshot = await getWalletSnapshotAction(address);
    const currentBalanceEth = snapshot.data?.balanceEth ?? 0;
    const currentBalanceUsd = snapshot.data?.balanceUsd ?? 0;
    const ethPrice = snapshot.data?.ethPrice ?? 2500;

    const points = await generateChartPoints(
      range,
      currentBalanceEth,
      ethPrice,
      address,
    );

    let changeAmount = 0;
    let changePercent = 0;

    if (points.length >= 2) {
      const firstPoint = points[0];
      const lastPoint = points[points.length - 1];
      changeAmount = lastPoint.value - firstPoint.value;
      changePercent =
        firstPoint.value > 0 ? (changeAmount / firstPoint.value) * 100 : 0;
    }

    const data: ChartData = {
      points,
      currentValue: currentBalanceUsd,
      changeAmount,
      changePercent,
      period: getPeriodLabel(range),
      valueType: "usd" as const,
    };

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("getChartAction error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Failed to get chart data",
    };
  }
}

function getTimeRangeConfig(filter: TimeFilter): {
  numPoints: number;
  intervalMs: number;
} {
  switch (filter) {
    case "1H":
      return { numPoints: 12, intervalMs: 5 * 60 * 1000 }; // 5 minutes
    case "6H":
      return { numPoints: 24, intervalMs: 15 * 60 * 1000 }; // 15 minutes
    case "1D":
      return { numPoints: 24, intervalMs: 60 * 60 * 1000 }; // 1 hour
    case "1W":
      return { numPoints: 28, intervalMs: 6 * 60 * 60 * 1000 }; // 6 hours
    case "1M":
      return { numPoints: 30, intervalMs: 24 * 60 * 60 * 1000 }; // 1 day
    case "All":
      return { numPoints: 52, intervalMs: 7 * 24 * 60 * 60 * 1000 }; // 1 week
    default:
      return { numPoints: 24, intervalMs: 60 * 60 * 1000 };
  }
}

function getPeriodLabel(filter: TimeFilter): string {
  switch (filter) {
    case "1H":
      return "Past Hour";
    case "6H":
      return "Past 6 Hours";
    case "1D":
      return "Past Day";
    case "1W":
      return "Past Week";
    case "1M":
      return "Past Month";
    case "All":
      return "All Time";
    default:
      return "Past Day";
  }
}

function formatChartDate(date: Date, filter: TimeFilter): string {
  const options: Intl.DateTimeFormatOptions = {};

  switch (filter) {
    case "1H":
    case "6H":
    case "1D":
      options.hour = "2-digit";
      options.minute = "2-digit";
      break;
    case "1W":
      options.weekday = "short";
      options.hour = "2-digit";
      break;
    case "1M":
      options.month = "short";
      options.day = "numeric";
      break;
    case "All":
      options.month = "short";
      options.year = "2-digit";
      break;
  }

  return date.toLocaleDateString("en-US", options);
}

async function generateChartPoints(
  filter: TimeFilter,
  currentBalanceEth: number,
  ethPrice: number,
  address: string,
): Promise<ChartDataPoint[]> {
  const { numPoints, intervalMs } = getTimeRangeConfig(filter);
  const now = Date.now();
  const startTime = now - (numPoints - 1) * intervalMs;

  const balanceHistory = await getBalanceHistory(address);
  const sortedHistory = [...balanceHistory].sort(
    (a, b) => a.timestamp - b.timestamp,
  );

  const relevantSnapshots = sortedHistory.filter(
    (s) => s.timestamp >= startTime && s.timestamp <= now,
  );

  const points: ChartDataPoint[] = [];

  let initialBalance = currentBalanceEth;
  let foundSnapshotBeforeStart = false;

  for (const snapshot of sortedHistory) {
    if (snapshot.timestamp <= startTime) {
      initialBalance = snapshot.balanceEth;
      foundSnapshotBeforeStart = true;
    } else {
      break;
    }
  }

  if (!foundSnapshotBeforeStart && sortedHistory.length > 0) {
    initialBalance = sortedHistory[0].balanceEth;
  }

  const balanceAtTime = new Map<number, number>();

  for (let i = 0; i < numPoints; i++) {
    const timestamp = now - (numPoints - 1 - i) * intervalMs;
    balanceAtTime.set(timestamp, -1);
  }

  for (const snapshot of relevantSnapshots) {
    balanceAtTime.set(snapshot.timestamp, snapshot.balanceEth);
  }

  const allTimestamps = Array.from(balanceAtTime.keys()).sort((a, b) => a - b);

  let currentBalance = initialBalance;
  for (const timestamp of allTimestamps) {
    const date = new Date(timestamp);

    const snapshotBalance = balanceAtTime.get(timestamp);
    if (snapshotBalance !== undefined && snapshotBalance !== -1) {
      currentBalance = snapshotBalance;
    } else {
      for (const snapshot of sortedHistory) {
        if (snapshot.timestamp <= timestamp) {
          currentBalance = snapshot.balanceEth;
        } else {
          break;
        }
      }
    }

    const valueUsd = currentBalance * ethPrice;

    points.push({
      timestamp,
      date: formatChartDate(date, filter),
      value: valueUsd,
      balanceEth: currentBalance,
    });
  }

  if (
    points.length > 0 &&
    points[points.length - 1].balanceEth !== currentBalanceEth
  ) {
    points.push({
      timestamp: now,
      date: formatChartDate(new Date(now), filter),
      value: currentBalanceEth * ethPrice,
      balanceEth: currentBalanceEth,
    });
  }

  return points;
}

export async function getWalletData() {
  const result = await getWalletSnapshotAction(WALLET_ADDRESS);
  const data = result.data;

  if (!data) {
    return {
      address: WALLET_ADDRESS,
      balance: 0,
      balanceUsd: 0,
      portfolioValue: 0,
      portfolioValueWithoutUsdc: 0,
      totalValue: 0,
      joinedDate: "Nov 2025",
      changeToday: 0,
      changePercent: 0,
    };
  }

  return {
    address: data.address,
    balance: data.balanceEth,
    balanceUsd: data.balanceUsd,
    portfolioValue: data.balanceUsd,
    portfolioValueWithoutUsdc: data.balanceUsd,
    totalValue: data.balanceUsd,
    joinedDate: "Nov 2025",
    changeToday: 0,
    changePercent: 0,
  };
}

export async function getProfitLossData(filter: TimeFilter) {
  const result = await getChartAction(WALLET_ADDRESS, filter);
  const data = result.data;

  if (!data) {
    return {
      currentValue: 0,
      changeAmount: 0,
      changePercent: 0,
      period: getPeriodLabel(filter),
      chartData: [],
    };
  }

  return {
    currentValue: data.currentValue,
    changeAmount: data.changeAmount,
    changePercent: data.changePercent,
    period: data.period,
    chartData: data.points,
  };
}

export async function withdrawFunds(
  amount: string,
  toAddress: string,
): Promise<TransactionResult> {
  return withdrawEthAction({
    to: toAddress,
    amountEth: amount,
    publicKey: WALLET_ADDRESS,
  });
}
