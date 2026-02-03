import {
  getProfitLossData,
  getWalletSnapshotAction,
} from "@/actions/wallet.server";
import { WalletDashboard } from "./WalletDashboard";

export const dynamic = "force-dynamic";

const WALLET_ADDRESS = process.env.NEXT_PUBLIC_WALLET_ADDRESS || "";

export default async function Home() {
  const [walletResult, profitLossData] = await Promise.all([
    getWalletSnapshotAction(WALLET_ADDRESS),
    getProfitLossData("1D"),
  ]);

  const walletSnapshot = walletResult.data ?? {
    address: WALLET_ADDRESS,
    balanceEth: 0,
    balanceWei: BigInt(0),
    balanceUsd: 0,
    ethPrice: 2500,
    updatedAt: Date.now(),
    cached: false,
  };

  const initialProfitLossData = profitLossData ?? {
    currentValue: 0,
    changeAmount: 0,
    changePercent: 0,
    period: "Past Day",
    chartData: [],
  };

  return (
    <main className="main">
      <div className="container">
        <WalletDashboard
          initialWalletSnapshot={walletSnapshot}
          initialProfitLossData={initialProfitLossData}
        />
      </div>
    </main>
  );
}
