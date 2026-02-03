"use client";

import NumberFlow from "@number-flow/react";
import { motion } from "motion/react";
import { useState } from "react";
import { DepositFundsModal } from "@/components/DepositFundsModal";
import { Button, Card } from "@/components/ui";
import { WithdrawFundsModal } from "@/components/WithdrawFundsModal";
import type { ProfitLossData, WalletSnapshot } from "@/types";
import styles from "./WalletBlock.module.css";

interface WalletBlockProps {
  walletSnapshot: WalletSnapshot;
  profitLossData: ProfitLossData;
  onTransactionComplete?: () => void;
}

function WalletIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="20" fill="#FF5100" fillOpacity="0.6" />
      <path
        d="M26.6667 20C26.6667 23.1427 26.6667 24.714 25.6904 25.6904C24.714 26.6667 23.1427 26.6667 20 26.6667C16.8573 26.6667 15.286 26.6667 14.3096 25.6904C13.3333 24.714 13.3333 23.1427 13.3333 20C13.3333 16.8573 13.3333 15.286 14.3096 14.3096C15.286 13.3333 16.8573 13.3333 20 13.3333"
        stroke="white"
        strokeLinecap="round"
      />
      <path
        d="M13.3333 20.3334L14.5011 19.3117C15.1086 18.7801 16.0242 18.8106 16.595 19.3814L19.4548 22.2412C19.913 22.6994 20.6342 22.7618 21.1643 22.3893L21.3631 22.2496C22.1259 21.7135 23.158 21.7756 23.851 22.3993L26 24.3334"
        stroke="white"
        strokeLinecap="round"
      />
      <path
        d="M24.3747 13.9569L24.6528 13.6789C25.1135 13.2182 25.8604 13.2182 26.3211 13.6789C26.7818 14.1396 26.7818 14.8865 26.3211 15.3472L26.0431 15.6253M24.3747 13.9569C24.3747 13.9569 24.4094 14.5478 24.9308 15.0692C25.4522 15.5906 26.0431 15.6253 26.0431 15.6253M24.3747 13.9569L21.8183 16.5133C21.6452 16.6865 21.5586 16.773 21.4841 16.8685C21.3963 16.9811 21.321 17.1029 21.2596 17.2318C21.2075 17.3411 21.1688 17.4573 21.0913 17.6896L20.8434 18.4333M26.0431 15.6253L23.4867 18.1817C23.3135 18.3548 23.227 18.4414 23.1315 18.5159C23.0189 18.6037 22.8971 18.679 22.7682 18.7404C22.6589 18.7925 22.5427 18.8312 22.3104 18.9087L21.5667 19.1566M21.5667 19.1566L21.0854 19.317C20.9711 19.3551 20.8451 19.3254 20.7599 19.2401C20.6746 19.1549 20.6449 19.0289 20.683 18.9146L20.8434 18.4333M21.5667 19.1566L20.8434 18.4333"
        stroke="white"
      />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M7.735 2.1L2.94583 7.16917C2.76499 7.36167 2.58999 7.74083 2.55499 8.00333L2.33916 9.89333C2.26333 10.5758 2.75333 11.0425 3.42999 10.9258L5.30833 10.605C5.57083 10.5583 5.93833 10.3658 6.11916 10.1675L10.9083 5.09833C11.7367 4.22333 12.11 3.22583 10.8208 2.00667C9.53749 0.799167 8.56333 1.225 7.735 2.1Z"
        stroke="#868686"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.93584 2.94583C7.18667 4.55583 8.49334 5.78667 10.115 5.95"
        stroke="#868686"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.75 12.8333H12.25"
        stroke="#868686"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DepositIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3.33334 10C3.33334 13.6819 6.31811 16.6667 10 16.6667C13.6819 16.6667 16.6667 13.6819 16.6667 10"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 3.33334L10 11.6667M10 11.6667L12.5 9.16667M10 11.6667L7.5 9.16667"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WithdrawIcon() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3.33332 10C3.33332 13.6819 6.31809 16.6667 9.99999 16.6667C13.6819 16.6667 16.6667 13.6819 16.6667 10"
        stroke="black"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10 11.6667L10 3.33333M10 3.33333L12.5 5.83333M10 3.33333L7.5 5.83333"
        stroke="black"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WalletBlock({
  walletSnapshot,
  profitLossData,
  onTransactionComplete,
}: WalletBlockProps) {
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showEditNameModal, setShowEditNameModal] = useState(false);
  const [walletName, setWalletName] = useState("My Wallet");
  const [tempName, setTempName] = useState("");

  const handleDeposit = () => {
    setShowDepositModal(true);
  };

  const handleWithdraw = () => {
    setShowWithdrawModal(true);
  };

  const handleEditName = () => {
    setTempName(walletName);
    setShowEditNameModal(true);
  };

  const handleSaveName = () => {
    if (tempName.trim()) {
      setWalletName(tempName.trim());
    }
    setShowEditNameModal(false);
  };

  const handleTransactionCompleted = () => {
    onTransactionComplete?.();
  };

  const dailyChange = profitLossData.changeAmount;
  const dailyChangePercent = profitLossData.changePercent;

  return (
    <>
      <Card className={styles.card}>
        <div className={styles.header}>
          <div className={styles.walletInfo}>
            <motion.div
              className={styles.walletIcon}
              whileHover={{ rotate: 15 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <WalletIcon />
            </motion.div>
            <div className={styles.walletMeta}>
              <div className={styles.walletName}>
                {walletName}
                <motion.button
                  className={styles.editButton}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleEditName}
                >
                  <EditIcon />
                </motion.button>
              </div>
              <div className={styles.joinedDate}>Joined Nov 2025</div>
            </div>
          </div>
          <div className={styles.portfolioSection}>
            <div className={styles.portfolioRow}>
              <span className={styles.portfolioLabel}>
                Portfolio (Not USDC)
              </span>
              <span className={styles.portfolioValue}>
                $
                <NumberFlow
                  value={walletSnapshot.balanceUsd}
                  format={{
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }}
                />
              </span>
            </div>
            <div className={styles.divider} />
            <div className={styles.portfolioRow}>
              <span className={styles.portfolioLabel}>USDC + Portfolio</span>
              <div className={styles.valueBlock}>
                <img
                  src="/money.svg"
                  alt="USDC"
                  width={24}
                  height={24}
                  style={{ marginRight: "2px" }}
                />
                <span className={styles.portfolioValue}>
                  $
                  <NumberFlow
                    value={walletSnapshot.balanceUsd}
                    format={{
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }}
                  />
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.balanceSection}>
          <div className={styles.balanceAmount}>
            <NumberFlow
              value={walletSnapshot.balanceUsd}
              format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              className={styles.balanceNumber}
            />
            <span
              className={styles.balanceNumber}
              style={{ marginLeft: "10px" }}
            >
              USDC
            </span>
          </div>
          <div className={styles.dailyChange}>
            <span
              className={
                dailyChange >= 0 ? styles.changePositive : styles.changeNegative
              }
            >
              {dailyChange >= 0 ? "+" : "-"}$
              <NumberFlow
                value={Math.abs(dailyChange)}
                format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
              />
            </span>
            <span
              className={
                dailyChange >= 0 ? styles.changeArrow : styles.changeArrowDown
              }
            >
              {dailyChange >= 0 ? "▲" : "▼"}
            </span>
            <span className={styles.changePercent}>
              {Math.abs(dailyChangePercent).toFixed(1)}%
            </span>
            <span className={styles.changeLabel}>Today</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Button
            variant="primary"
            icon={<DepositIcon />}
            fullWidth
            onClick={handleDeposit}
          >
            Deposit
          </Button>
          <Button
            variant="secondary"
            icon={<WithdrawIcon />}
            fullWidth
            onClick={handleWithdraw}
          >
            Withdraw
          </Button>
        </div>
      </Card>

      <DepositFundsModal
        isOpen={showDepositModal}
        onClose={() => setShowDepositModal(false)}
        publicKey={walletSnapshot.address}
        onDeposited={handleTransactionCompleted}
      />

      <WithdrawFundsModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        currentBalance={walletSnapshot.balanceEth}
        publicKey={walletSnapshot.address}
        onWithdrawn={handleTransactionCompleted}
      />

      {showEditNameModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowEditNameModal(false)}
        >
          <motion.div
            className={styles.editModal}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>Edit Wallet Name</h3>
            <input
              type="text"
              className={styles.nameInput}
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              placeholder="Enter wallet name"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
            />
            <div className={styles.modalActions}>
              <Button
                variant="secondary"
                onClick={() => setShowEditNameModal(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" onClick={handleSaveName}>
                Save
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
