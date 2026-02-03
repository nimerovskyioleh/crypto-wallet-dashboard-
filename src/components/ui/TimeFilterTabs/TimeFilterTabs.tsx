"use client";

import { motion } from "motion/react";
import type { TimeFilter } from "@/types";
import styles from "./TimeFilterTabs.module.css";

interface TimeFilterTabsProps {
  activeFilter: TimeFilter;
  onFilterChange: (filter: TimeFilter) => void;
  isLoading?: boolean;
}

const filters: TimeFilter[] = ["1H", "6H", "1D", "1W", "1M", "All"];

export function TimeFilterTabs({
  activeFilter,
  onFilterChange,
  isLoading,
}: TimeFilterTabsProps) {
  return (
    <div className={styles.container}>
      {filters.map((filter) => (
        <motion.button
          key={filter}
          className={`${styles.tab} ${activeFilter === filter ? styles.active : ""}`}
          onClick={() => onFilterChange(filter)}
          disabled={isLoading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          whileDrag={{ scale: 0.9 }}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.05}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {activeFilter === filter && (
            <motion.div
              className={styles.activeBackground}
              layoutId="activeTab"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <span className={styles.label}>{filter}</span>
        </motion.button>
      ))}
    </div>
  );
}
