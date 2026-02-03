"use client";

import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ChartDataPoint } from "@/types";
import styles from "./BalanceChart.module.css";

interface BalanceChartProps {
  data: ChartDataPoint[];
  currentValue: number;
  valueType: "eth" | "usd";
  period?: string;
  onHoverValue?: (value: number | null, date: string | null) => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint }>;
  valueType: "eth" | "usd";
}

function CustomTooltip({ active, payload, valueType }: CustomTooltipProps) {
  if (!active || !payload?.[0]) return null;

  const data = payload[0].payload;
  const formatValue =
    valueType === "usd"
      ? `$${data.value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : `${data.balanceEth.toFixed(6)} ETH`;

  return (
    <motion.div
      className={styles.tooltip}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
    >
      <div className={styles.tooltipDate}>{data.date}</div>
      <div className={styles.tooltipValue}>{formatValue}</div>
      {valueType === "usd" && (
        <div className={styles.tooltipEth}>
          {data.balanceEth.toFixed(6)} ETH
        </div>
      )}
    </motion.div>
  );
}

export function BalanceChart({
  data,
  currentValue,
  valueType,
  period,
  onHoverValue,
}: BalanceChartProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const handleMouseMove = useCallback(
    (state: unknown) => {
      const s = state as { activePayload?: Array<{ payload: ChartDataPoint }> };
      if (s?.activePayload?.[0]) {
        const point = s.activePayload[0].payload;
        setHoveredValue(point.value);
        setHoveredDate(point.date);
        onHoverValue?.(point.value, point.date);
      }
    },
    [onHoverValue],
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredValue(null);
    setHoveredDate(null);
    onHoverValue?.(null, null);
  }, [onHoverValue]);

  const displayValue = hoveredValue !== null ? hoveredValue : currentValue;
  const prefix = valueType === "usd" ? "$" : "";
  const suffix = valueType === "eth" ? " ETH" : "";

  const currentEthBalance =
    data.length > 0 ? data[data.length - 1].balanceEth : 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.valueContainer}>
          <motion.div
            className={styles.valuePrefix}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {prefix}
          </motion.div>
          <NumberFlow
            value={displayValue}
            format={{
              minimumFractionDigits: valueType === "usd" ? 2 : 4,
              maximumFractionDigits: valueType === "usd" ? 2 : 6,
            }}
            className={styles.value}
            transformTiming={{ duration: 400, easing: "ease-out" }}
            spinTiming={{ duration: 400, easing: "ease-out" }}
          />
          {suffix && <span className={styles.valueSuffix}>{suffix}</span>}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={hoveredDate || period || "current"}
            className={styles.dateLabel}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
          >
            {hoveredDate || period || "Current"}
          </motion.div>
        </AnimatePresence>
        {valueType === "usd" && (
          <div className={styles.ethBalance}>
            {currentEthBalance.toFixed(6)} ETH
          </div>
        )}
      </div>

      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart
            data={data}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={["auto", "auto"]} />
            <Tooltip
              content={<CustomTooltip valueType={valueType} />}
              cursor={{
                stroke: "#f97316",
                strokeWidth: 1,
                strokeDasharray: "5 5",
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#f97316"
              strokeWidth={2.5}
              fill="url(#balanceGradient)"
              animationDuration={800}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
