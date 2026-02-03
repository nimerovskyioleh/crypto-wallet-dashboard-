"use client";

import { motion } from "motion/react";
import { useCallback, useState, useTransition } from "react";
import { getChartAction } from "@/actions/wallet.server";
import { BalanceChart } from "@/components/BalanceChart";
import { Card, TimeFilterTabs } from "@/components/ui";
import type { ChartData, TimeFilter } from "@/types";
import styles from "./BalanceChangeBlock.module.css";

interface BalanceChangeBlockProps {
  initialData: ChartData;
  publicKey: string;
}

function RefreshIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14 8C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C10.2091 2 12.1409 3.27477 13.1972 5.14286"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M10.5 5.14286H13.5V2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M3 17V7L7 11L10 5L14 9L17 3"
        stroke="#f97316"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BalanceChangeBlock({
  initialData,
  publicKey,
}: BalanceChangeBlockProps) {
  const [isPending, startTransition] = useTransition();
  const [activeFilter, setActiveFilter] = useState<TimeFilter>("6H");
  const [data, setData] = useState<ChartData>(initialData);

  const handleFilterChange = useCallback(
    (filter: TimeFilter) => {
      setActiveFilter(filter);

      startTransition(async () => {
        const result = await getChartAction(publicKey, filter);
        if (result.success && result.data) {
          setData(result.data);
        }
      });
    },
    [publicKey],
  );

  const handleRefresh = useCallback(() => {
    startTransition(async () => {
      const result = await getChartAction(publicKey, activeFilter);
      if (result.success && result.data) {
        setData(result.data);
      }
    });
  }, [publicKey, activeFilter]);

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <motion.div
            className={styles.chartIcon}
            animate={{ y: [0, -3, 0] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <ChartIcon />
          </motion.div>
          <span className={styles.title}>Balance History</span>
          <motion.button
            className={styles.refreshButton}
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleRefresh}
            disabled={isPending}
          >
            <RefreshIcon />
          </motion.button>
        </div>

        <TimeFilterTabs
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
          isLoading={isPending}
        />
      </div>

      <motion.div
        className={styles.chartWrapper}
        initial={false}
        animate={{ opacity: isPending ? 0.5 : 1 }}
        transition={{ duration: 0.2 }}
      >
        <BalanceChart
          data={data.points}
          currentValue={data.currentValue}
          valueType={data.valueType}
          period={data.period}
        />
      </motion.div>

      <motion.div
        className={styles.watermark}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.1 }}
        transition={{ delay: 0.5 }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20 4L36 12V28L20 36L4 28V12L20 4Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M20 12L28 16V24L20 28L12 24V16L20 12Z"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </motion.div>
    </Card>
  );
}
