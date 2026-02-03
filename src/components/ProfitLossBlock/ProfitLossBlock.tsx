"use client";

import { motion } from "motion/react";
import { useCallback, useState, useTransition } from "react";
import { getProfitLossData } from "@/actions/wallet.server";
import { ProfitChart } from "@/components/ProfitChart";
import { Card, TimeFilterTabs } from "@/components/ui";
import type { ProfitLossData, TimeFilter } from "@/types";
import styles from "./ProfitLossBlock.module.css";

interface ProfitLossBlockProps {
  initialData: ProfitLossData;
  publicKey?: string;
}

function TrendIcon({ isLoss }: { isLoss: boolean }) {
  return (
    <svg
      width="10"
      height="6"
      viewBox="0 0 10 6"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ transform: isLoss ? "rotate(180deg)" : "none" }}
    >
      <path
        d="M4.9136 0.109901L9.20007 4.53022C9.46754 4.80604 9.30541 5.33333 8.95313 5.33333H0.380202C0.0279254 5.33333 -0.134204 4.80604 0.133264 4.53022L4.41973 0.109901C4.56183 -0.0366334 4.77151 -0.0366329 4.9136 0.109901Z"
        fill={isLoss ? "#DC2626" : "#3CAB68"}
      />
    </svg>
  );
}
function ExportTrend() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.3335 3.66667C6.66118 3.32953 7.53334 2 8.00016 2M9.66683 3.66667C9.33914 3.32953 8.46698 2 8.00016 2M8.00016 2V7.33333"
        stroke="#868686"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M1.66669 6.66667C1.66669 9.65223 1.66669 11.145 2.59418 12.0725C3.52168 13 5.01446 13 8.00002 13C10.9856 13 12.4784 13 13.4059 12.0725C14.3334 11.145 14.3334 9.65223 14.3334 6.66667"
        stroke="#868686"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ProfitLossBlock({ initialData }: ProfitLossBlockProps) {
  const [isPending, startTransition] = useTransition();
  const [activeFilter, setActiveFilter] = useState<TimeFilter>("1D");
  const [data, setData] = useState<ProfitLossData>(initialData);

  const handleFilterChange = useCallback((filter: TimeFilter) => {
    setActiveFilter(filter);

    startTransition(async () => {
      const newData = await getProfitLossData(filter);
      setData(newData);
    });
  }, []);

  const handleHoverValue = useCallback(
    (_value: number | null, _date: string | null) => {},
    [],
  );

  const isLoss = data.changeAmount < 0;

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <motion.div
            className={styles.trendIcon}
            animate={{ y: [0, -3, 0] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          >
            <TrendIcon isLoss={isLoss} />
          </motion.div>
          <span className={styles.title}>Profit/Loss</span>
          <ExportTrend />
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
        <ProfitChart
          data={data.chartData}
          changeAmount={data.changeAmount}
          changePercent={data.changePercent}
          period={data.period}
          onHoverValue={handleHoverValue}
        />
      </motion.div>
    </Card>
  );
}
