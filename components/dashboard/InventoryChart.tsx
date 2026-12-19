"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  ComposedChart,
} from "recharts";

import type { DashboardInventoryOverview } from "@/types/dashboard";

interface InventoryChartProps {
  data: DashboardInventoryOverview[];
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function InventoryChart({ data }: InventoryChartProps) {
  const chartData = data.map((item) => ({
    date: formatDate(item.date),
    stockIn: item.stockIn,
    stockOut: item.stockOut,
  }));

  return (
    <article className="card min-w-0 overflow-hidden rounded-2xl p-5 md:p-6">
      <div className="mb-5 flex flex-col gap-4 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
            Inventory Overview
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Monitor stock movements over time
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#7655d9] shadow-[0_0_0_3px_rgba(118,85,217,0.12)]" />
            Stock In
          </span>

          <span className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#b7a5ed] shadow-[0_0_0_3px_rgba(183,165,237,0.16)]" />
            Stock Out
          </span>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
          >
            <defs>
              <linearGradient id="stockInGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7655d9" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#7655d9" stopOpacity={0} />
              </linearGradient>

              <linearGradient id="stockOutGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b7a5ed" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#b7a5ed" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="var(--border)"
              strokeDasharray="3 6"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              axisLine={false}
              tickLine={false}
              tickMargin={14}
            />

            <YAxis
              tick={{ fontSize: 11, fill: "var(--muted)" }}
              axisLine={false}
              tickLine={false}
              tickMargin={10}
            />

            <Tooltip
              cursor={{
                stroke: "var(--accent)",
                strokeDasharray: "4 4",
                strokeOpacity: 0.35,
              }}
              contentStyle={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                borderRadius: 14,
                color: "var(--text)",
                boxShadow: "0 10px 30px rgba(40,30,80,0.1)",
                padding: "12px 15px",
                fontSize: 12,
              }}
              labelStyle={{
                color: "var(--muted)",
                fontWeight: 600,
                marginBottom: 6,
              }}
            />

            <Area
              type="monotone"
              dataKey="stockIn"
              stroke="none"
              fill="url(#stockInGradient)"
              tooltipType="none"
              legendType="none"
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="stockOut"
              stroke="none"
              fill="url(#stockOutGradient)"
              tooltipType="none"
              legendType="none"
              isAnimationActive={false}
            />

            <Line
              type="monotone"
              dataKey="stockIn"
              name="Stock In"
              stroke="#7655d9"
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#7655d9",
                stroke: "var(--surface)",
                strokeWidth: 3,
              }}
            />

            <Line
              type="monotone"
              dataKey="stockOut"
              name="Stock Out"
              stroke="#b7a5ed"
              strokeWidth={3}
              dot={false}
              activeDot={{
                r: 5,
                fill: "#b7a5ed",
                stroke: "var(--surface)",
                strokeWidth: 3,
              }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
