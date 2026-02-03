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
import styles from "./ProfitChart.module.css";

interface ProfitChartProps {
  data: ChartDataPoint[];
  changeAmount: number;
  changePercent?: number;
  period?: string;
  onHoverValue?: (value: number | null, date: string | null) => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDataPoint }>;
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.[0]) return null;

  const data = payload[0].payload;
  const fullDate = new Date(data.timestamp).toLocaleString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      className={styles.tooltip}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
    >
      <div className={styles.tooltipDate}>{fullDate}</div>
      <div className={styles.tooltipValue}>
        $
        {data.value.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </div>
    </motion.div>
  );
}

export function ProfitChart({
  data,
  changeAmount,
  period,
  onHoverValue,
}: ProfitChartProps) {
  const [hoveredProfit, setHoveredProfit] = useState<number | null>(null);
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const startValue = data.length > 0 ? data[0].value : 0;

  const handleMouseMove = useCallback(
    (state: unknown) => {
      const s = state as { activePayload?: Array<{ payload: ChartDataPoint }> };
      if (s?.activePayload?.[0]) {
        const point = s.activePayload[0].payload;
        const profitAtPoint = point.value - startValue;
        setHoveredProfit(profitAtPoint);
        setHoveredDate(point.date);
        onHoverValue?.(profitAtPoint, point.date);
      }
    },
    [onHoverValue, startValue],
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredProfit(null);
    setHoveredDate(null);
    onHoverValue?.(null, null);
  }, [onHoverValue]);

  const displayValue = hoveredProfit !== null ? hoveredProfit : changeAmount;
  const isPositive = displayValue >= 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.valueContainer}>
          <motion.div
            className={styles.valuePrefix}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {isPositive ? "+$" : "-$"}
          </motion.div>
          <NumberFlow
            value={Math.abs(displayValue)}
            format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
            className={styles.value}
            transformTiming={{ duration: 400, easing: "ease-out" }}
            spinTiming={{ duration: 400, easing: "ease-out" }}
          />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={hoveredDate || period}
            className={styles.dateLabel}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
          >
            {hoveredDate || period}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
          >
            <defs>
              <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ea580c" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#ea580c" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="timestamp"
              type="number"
              domain={["dataMin", "dataMax"]}
              hide
            />
            <YAxis hide domain={["auto", "auto"]} />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "#ea580c",
                strokeWidth: 1,
                strokeDasharray: "5 5",
              }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#ea580c"
              strokeWidth={2.5}
              fill="url(#profitGradient)"
              animationDuration={800}
              animationEasing="ease-out"
              dot={false}
              activeDot={{
                r: 6,
                fill: "#ea580c",
                stroke: "#fff",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
