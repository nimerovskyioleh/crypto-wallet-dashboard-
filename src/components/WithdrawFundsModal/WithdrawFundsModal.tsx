"use client";

import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { withdrawEthAction } from "@/actions/wallet.server";
import { Button } from "@/components/ui";
import styles from "./WithdrawFundsModal.module.css";

interface WithdrawFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBalance: number;
  publicKey: string;
  onWithdrawn?: () => void;
}

function ExternalLinkIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6 3H3.5C2.67157 3 2 3.67157 2 4.5V12.5C2 13.3284 2.67157 14 3.5 14H11.5C12.3284 14 13 13.3284 13 12.5V10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M9 2H14M14 2V7M14 2L7 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SuccessIcon() {
  return (
    <svg
      width="48"
      height="48"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="24" cy="24" r="22" stroke="#10b981" strokeWidth="3" />
      <path
        d="M14 24L21 31L34 18"
        stroke="#10b981"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 6V10M10 14H10.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M8.57 2.153L1.515 14.506A1.635 1.635 0 003.03 17h13.94a1.635 1.635 0 001.515-2.494L11.43 2.153a1.635 1.635 0 00-2.86 0z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WithdrawFundsModal({
  isOpen,
  onClose,
  currentBalance,
  publicKey,
  onWithdrawn,
}: WithdrawFundsModalProps) {
  const [isPending, startTransition] = useTransition();
  const [amount, setAmount] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    success: boolean;
    hash?: string;
    explorerUrl?: string;
  } | null>(null);

  const chainId = process.env.NEXT_PUBLIC_CHAIN_ID || "11155111";
  const networkName = chainId === "11155111" ? "Sepolia" : "Mainnet";
  const serverAddress = process.env.NEXT_PUBLIC_WALLET_ADDRESS || "";

  const amountNum = Number.parseFloat(amount) || 0;
  const isValidAmount = amountNum > 0 && amountNum <= currentBalance;
  const isValidAddress = /^0x[a-fA-F0-9]{40}$/.test(toAddress);
  const isSelfTransfer =
    toAddress.toLowerCase() === serverAddress.toLowerCase();

  const handleSubmit = () => {
    setError("");
    setResult(null);

    if (!amount || amountNum <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (!isValidAddress) {
      setError("Please enter a valid Ethereum address");
      return;
    }

    if (isSelfTransfer) {
      setError("Cannot withdraw to the same wallet address");
      return;
    }

    if (amountNum > currentBalance) {
      setError(
        `Insufficient balance. Available: ${currentBalance.toFixed(6)} ETH`,
      );
      return;
    }

    startTransition(async () => {
      try {
        const txResult = await withdrawEthAction({
          to: toAddress,
          amountEth: amount,
          publicKey,
        });

        if (txResult.success) {
          setResult({
            success: true,
            hash: txResult.hash,
            explorerUrl: txResult.explorerUrl,
          });
          onWithdrawn?.();
        } else {
          setError(txResult.error || "Transaction failed");
        }
      } catch (err) {
        setError("An error occurred while sending the transaction");
      }
    });
  };

  const resetState = () => {
    setAmount("");
    setToAddress("");
    setError("");
    setResult(null);
  };

  const handleClose = () => {
    if (!isPending) {
      resetState();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.modalOverlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>Withdraw ETH</h3>
            <p className={styles.networkBadge}>{networkName} Network</p>

            <div className={styles.modalContent}>
              {result?.success && (
                <motion.div
                  className={styles.successState}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <SuccessIcon />
                  <div className={styles.successAmount}>
                    -
                    <NumberFlow
                      value={amountNum}
                      format={{
                        minimumFractionDigits: 6,
                        maximumFractionDigits: 6,
                      }}
                    />{" "}
                    ETH
                  </div>
                  <p className={styles.successText}>
                    Transaction sent successfully!
                  </p>
                  {result.explorerUrl && (
                    <motion.a
                      href={result.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.txLink}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      View Transaction <ExternalLinkIcon />
                    </motion.a>
                  )}
                  <p className={styles.txHash}>
                    TX: {result.hash?.slice(0, 10)}...{result.hash?.slice(-8)}
                  </p>
                </motion.div>
              )}

              {!result?.success && (
                <>
                  <div className={styles.balanceInfo}>
                    <span className={styles.balanceLabel}>
                      Available Balance
                    </span>
                    <span className={styles.balanceValue}>
                      <NumberFlow
                        value={currentBalance}
                        format={{
                          minimumFractionDigits: 6,
                          maximumFractionDigits: 6,
                        }}
                      />{" "}
                      ETH
                    </span>
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.label}>Amount (ETH)</label>
                    <div className={styles.inputWrapper}>
                      <input
                        type="number"
                        step="0.0001"
                        min="0"
                        max={currentBalance}
                        className={styles.input}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.0"
                        disabled={isPending}
                      />
                    </div>
                    {amountNum > 0 && amountNum > currentBalance && (
                      <span className={styles.inputError}>
                        Exceeds available balance
                      </span>
                    )}
                  </div>

                  <div className={styles.inputGroup}>
                    <label className={styles.label}>Recipient Address</label>
                    <input
                      type="text"
                      className={`${styles.input} ${isSelfTransfer ? styles.inputInvalid : ""}`}
                      value={toAddress}
                      onChange={(e) => setToAddress(e.target.value)}
                      placeholder="0x..."
                      disabled={isPending}
                    />
                    {isSelfTransfer && (
                      <span className={styles.inputError}>
                        <WarningIcon /> Cannot send to your own wallet
                      </span>
                    )}
                  </div>

                  {error && (
                    <motion.div
                      className={styles.error}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {error}
                    </motion.div>
                  )}

                  <div className={styles.warning}>
                    <WarningIcon />
                    <span>
                      Make sure the recipient address is correct. Transactions
                      cannot be reversed.
                    </span>
                  </div>
                </>
              )}

              <div className={styles.modalActions}>
                <Button
                  variant="secondary"
                  onClick={handleClose}
                  disabled={isPending}
                >
                  {result?.success ? "Close" : "Cancel"}
                </Button>
                {!result?.success && (
                  <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={
                      isPending ||
                      !isValidAmount ||
                      !isValidAddress ||
                      isSelfTransfer
                    }
                  >
                    {isPending ? (
                      <>
                        <motion.div
                          className={styles.spinner}
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        />
                        Sending...
                      </>
                    ) : (
                      "Confirm Withdrawal"
                    )}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
