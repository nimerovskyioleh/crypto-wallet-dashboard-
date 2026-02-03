import { ethers } from "ethers";

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || "";
const CHAIN_ID = Number(
  process.env.CHAIN_ID || process.env.NEXT_PUBLIC_CHAIN_ID || "11155111",
);
const RPC_URL = process.env.RPC_URL || "";

const BASE_URL =
  CHAIN_ID === 11155111
    ? "https://api-sepolia.etherscan.io/api"
    : "https://api.etherscan.io/api";

interface EtherscanResponse<T> {
  status: string;
  message: string;
  result: T;
}

export function isEtherscanConfigured(): boolean {
  return Boolean(ETHERSCAN_API_KEY);
}

export async function getEthBalance(address: string): Promise<string> {
  if (RPC_URL) {
    try {
      const provider = new ethers.JsonRpcProvider(
        RPC_URL,
        {
          chainId: CHAIN_ID,
          name: CHAIN_ID === 11155111 ? "sepolia" : "mainnet",
        },
        {
          staticNetwork: true,
        },
      );

      const balance = await provider.getBalance(address);
      return balance.toString();
    } catch {
      // fallback to Etherscan
    }
  }

  if (!isEtherscanConfigured()) {
    return ethers.parseEther("0.5").toString();
  }

  try {
    const url = `${BASE_URL}?module=account&action=balance&address=${address}&tag=latest&apikey=${ETHERSCAN_API_KEY}`;

    const response = await fetch(url, {
      next: { revalidate: 30 },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data: EtherscanResponse<string> = await response.json();

    if (data.status !== "1") {
      return ethers.parseEther("0.5").toString();
    }

    return data.result;
  } catch {
    return ethers.parseEther("0.5").toString();
  }
}

export async function getEthPrice(): Promise<number> {
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
      {
        next: { revalidate: 60 },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const price = data?.ethereum?.usd;

    if (!price) {
      throw new Error("Invalid response format");
    }

    return price;
  } catch {
    return 2500;
  }
}

export async function getTransactionHistory(
  address: string,
  page = 1,
  offset = 10,
): Promise<EtherscanTransaction[]> {
  if (!isEtherscanConfigured()) {
    return [];
  }

  try {
    const url = `${BASE_URL}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${offset}&sort=desc&apikey=${ETHERSCAN_API_KEY}`;

    const response = await fetch(url, { next: { revalidate: 30 } });
    const data: EtherscanResponse<EtherscanTransaction[]> =
      await response.json();

    if (data.status !== "1") {
      return [];
    }

    return data.result;
  } catch {
    return [];
  }
}

export async function getInternalTransactions(
  address: string,
  page = 1,
  offset = 10,
): Promise<EtherscanInternalTx[]> {
  if (!isEtherscanConfigured()) {
    return [];
  }

  try {
    const url = `${BASE_URL}?module=account&action=txlistinternal&address=${address}&startblock=0&endblock=99999999&page=${page}&offset=${offset}&sort=desc&apikey=${ETHERSCAN_API_KEY}`;

    const response = await fetch(url, { next: { revalidate: 30 } });
    const data: EtherscanResponse<EtherscanInternalTx[]> =
      await response.json();

    if (data.status !== "1") {
      return [];
    }

    return data.result;
  } catch {
    return [];
  }
}

export interface EtherscanTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  gasPrice: string;
  gasUsed: string;
  isError: string;
  blockNumber: string;
  nonce: string;
  input: string;
}

export interface EtherscanInternalTx {
  hash: string;
  from: string;
  to: string;
  value: string;
  timeStamp: string;
  isError: string;
  type: string;
}
