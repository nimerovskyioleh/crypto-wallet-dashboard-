"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import styles from "./Button.module.css";

interface ButtonProps {
  variant?: "primary" | "secondary";
  children: ReactNode;
  icon?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}

export function Button({
  variant = "primary",
  children,
  icon,
  fullWidth = false,
  className,
  disabled,
  onClick,
  type = "button",
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      className={`${styles.button} ${styles[variant]} ${fullWidth ? styles.fullWidth : ""} ${className || ""}`}
      whileHover={{
        scale: disabled ? 1 : 1.02,
        boxShadow: disabled
          ? "none"
          : variant === "primary"
            ? "0 8px 25px rgba(234, 88, 12, 0.4)"
            : "0 8px 25px rgba(0, 0, 0, 0.1)",
      }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      whileDrag={{ scale: 1.05, opacity: 0.8 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      disabled={disabled}
      onClick={onClick}
    >
      {icon && <span className={styles.icon}>{icon}</span>}
      {children}
    </motion.button>
  );
}
