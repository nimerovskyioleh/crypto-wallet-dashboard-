"use client";

import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { refreshWalletSnapshotAction } from "@/actions/wallet.server";
import { Button } from "@/components/ui";
import styles from "./DepositFundsModal.module.css";

interface DepositFundsModalProps {
  isOpen: boolean;
  onClose: () => void;
  publicKey: string;
  onDeposited?: () => void;
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        x="5"
        y="5"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M3 10.5V3.5C3 2.67157 3.67157 2 4.5 2H10.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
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

function CheckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3 8.5L6 11.5L13 4.5"
        stroke="currentColor"
        strokeWidth="2"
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

function formatAddress(address: string, startChars = 6, endChars = 4): string {
  if (!address || address.length < startChars + endChars) {
    return address;
  }
  return `${address.slice(0, startChars)}…${address.slice(-endChars)}`;
}

function buildExplorerUrl(
  address: string,
  type: "address" | "tx" = "address",
): string {
  const chainId = process.env.NEXT_PUBLIC_CHAIN_ID || "11155111";
  const baseUrl =
    chainId === "11155111"
      ? "https://sepolia.etherscan.io"
      : "https://etherscan.io";
  return `${baseUrl}/${type}/${address}`;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return successful;
    } catch {
      return false;
    }
  }
}

export function DepositFundsModal({
  isOpen,
  onClose,
  publicKey,
  onDeposited,
}: DepositFundsModalProps) {
  const [isPending, startTransition] = useTransition();
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    detected: boolean;
    balanceChange: number;
    txHash?: string;
    explorerUrl?: string;
    message: string;
  } | null>(null);

  const depositAddress = process.env.NEXT_PUBLIC_WALLET_ADDRESS || "";
  const chainId = process.env.NEXT_PUBLIC_CHAIN_ID || "11155111";
  const networkName = chainId === "11155111" ? "Sepolia" : "Mainnet";

  const handleCopyAddress = async () => {
    const success = await copyToClipboard(depositAddress);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenExplorer = () => {
    const url = buildExplorerUrl(depositAddress, "address");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCheckDeposit = () => {
    if (!depositAddress) {
      setError("Deposit address not configured");
      return;
    }

    setError("");
    setResult(null);

    startTransition(async () => {
      try {
        const refreshResult = await refreshWalletSnapshotAction(publicKey, {
          force: true,
        });

        if (!refreshResult.success) {
          setError(refreshResult.error || "Failed to check for deposit");
          return;
        }

        const balanceChange = refreshResult.balanceChange ?? 0;
        const detected = balanceChange > 0.000001;

        setResult({
          detected,
          balanceChange,
          txHash: refreshResult.txHash,
          explorerUrl: refreshResult.explorerUrl,
          message:
            refreshResult.message ||
            (detected
              ? `Deposit detected: +${balanceChange.toFixed(6)} ETH`
              : "No new deposit detected yet. It may take 15-60 seconds. Try again."),
        });

        if (detected) {
          onDeposited?.();
          setTimeout(() => {
            onClose();
            resetState();
          }, 3000);
        }
      } catch (err) {
        setError("An error occurred while checking for deposit");
      }
    });
  };

  const resetState = () => {
    setAmount("");
    setError("");
    setResult(null);
    setCopied(false);
  };

  const handleClose = () => {
    if (!isPending) {
      resetState();
      onClose();
    }
  };

  if (!isOpen) return null;

  const hasValidAddress = Boolean(depositAddress);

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
            <h3 className={styles.modalTitle}>Deposit ETH</h3>
            <p className={styles.networkBadge}>{networkName} Network</p>

            {!hasValidAddress ? (
              <div className={styles.errorState}>
                <p className={styles.errorText}>
                  Deposit address not configured. Please set
                  NEXT_PUBLIC_WALLET_ADDRESS in your environment variables.
                </p>
              </div>
            ) : (
              <div className={styles.modalContent}>
                {result?.detected && (
                  <motion.div
                    className={styles.successState}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <SuccessIcon />
                    <div className={styles.successAmount}>
                      +
                      <NumberFlow
                        value={result.balanceChange}
                        format={{
                          minimumFractionDigits: 6,
                          maximumFractionDigits: 6,
                        }}
                      />{" "}
                      ETH
                    </div>
                    <p className={styles.successText}>{result.message}</p>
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
                  </motion.div>
                )}

                {!result?.detected && (
                  <>
                    <div className={styles.section}>
                      <label className={styles.sectionLabel}>
                        Deposit Address
                      </label>
                      <div className={styles.addressBox}>
                        <div className={styles.addressDisplay}>
                          <span className={styles.addressShort}>
                            {formatAddress(depositAddress, 10, 8)}
                          </span>
                          <span
                            className={styles.addressFull}
                            title={depositAddress}
                          >
                            {depositAddress}
                          </span>
                        </div>

                        <div className={styles.addressActions}>
                          <motion.button
                            className={`${styles.iconButton} ${copied ? styles.copied : ""}`}
                            onClick={handleCopyAddress}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            title={copied ? "Copied!" : "Copy address"}
                          >
                            {copied ? <CheckIcon /> : <CopyIcon />}
                          </motion.button>

                          <motion.button
                            className={styles.iconButton}
                            onClick={handleOpenExplorer}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            title="View on Etherscan"
                          >
                            <ExternalLinkIcon />
                          </motion.button>
                        </div>
                      </div>

                      {copied && (
                        <motion.div
                          className={styles.copyToast}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          Address copied to clipboard!
                        </motion.div>
                      )}
                    </div>

                    <div className={styles.section}>
                      <label className={styles.sectionLabel}>
                        Amount (optional)
                      </label>
                      <div className={styles.inputWrapper}>
                        <input
                          type="number"
                          step="0.0001"
                          min="0"
                          className={styles.input}
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="0.0"
                        />
                        <span className={styles.inputSuffix}>ETH</span>
                      </div>
                      <p className={styles.helperText}>
                        Send ETH from your wallet (e.g., MetaMask) to the
                        address above. Then click "I've sent funds" to check for
                        the deposit.
                      </p>
                    </div>

                    {result && !result.detected && (
                      <motion.div
                        className={styles.infoBox}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <p>{result.message}</p>
                      </motion.div>
                    )}

                    {error && (
                      <motion.div
                        className={styles.error}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        {error}
                      </motion.div>
                    )}
                  </>
                )}

                <div className={styles.modalActions}>
                  <Button
                    variant="secondary"
                    onClick={handleClose}
                    disabled={isPending}
                  >
                    {result?.detected ? "Close" : "Cancel"}
                  </Button>
                  {!result?.detected && (
                    <Button
                      variant="primary"
                      onClick={handleCheckDeposit}
                      disabled={isPending || !hasValidAddress}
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
                          Checking...
                        </>
                      ) : (
                        "I've sent funds"
                      )}
                    </Button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
