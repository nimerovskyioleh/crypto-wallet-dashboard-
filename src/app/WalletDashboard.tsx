"use client";

import { motion } from "motion/react";
import { useCallback, useState } from "react";
import {
  getProfitLossData,
  getWalletSnapshotAction,
} from "@/actions/wallet.server";
import { ProfitLossBlock } from "@/components/ProfitLossBlock";
import { WalletBlock } from "@/components/WalletBlock";
import type { ProfitLossData, WalletSnapshot } from "@/types";
import styles from "./WalletDashboard.module.css";

interface WalletDashboardProps {
  initialWalletSnapshot: WalletSnapshot;
  initialProfitLossData: ProfitLossData;
}

export function WalletDashboard({
  initialWalletSnapshot,
  initialProfitLossData,
}: WalletDashboardProps) {
  const [walletSnapshot, setWalletSnapshot] = useState<WalletSnapshot>(
    initialWalletSnapshot,
  );
  const [profitLossData, setProfitLossData] = useState<ProfitLossData>(
    initialProfitLossData,
  );

  const handleTransactionComplete = useCallback(async () => {
    const [walletResult, profitResult] = await Promise.all([
      getWalletSnapshotAction(walletSnapshot.address, { force: true }),
      getProfitLossData("1D"),
    ]);

    if (walletResult.success && walletResult.data) {
      setWalletSnapshot(walletResult.data);
    }

    if (profitResult) {
      setProfitLossData(profitResult);
    }
  }, [walletSnapshot.address]);

  return (
    <div className={styles.dashboard}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <WalletBlock
          walletSnapshot={walletSnapshot}
          profitLossData={profitLossData}
          onTransactionComplete={handleTransactionComplete}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
      >
        <ProfitLossBlock
          initialData={initialProfitLossData}
          publicKey={walletSnapshot.address}
        />
      </motion.div>
    </div>
  );
}
