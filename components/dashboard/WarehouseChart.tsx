"use client";

import type { DashboardWarehouse } from "@/types/dashboard";

interface WarehouseChartProps {
  warehouses: DashboardWarehouse[];
  totalStock: number;
}

const colors = ["#7655d9", "#9b80e8", "#b7a5ed", "#d0c3f4", "#e5def8"];

export default function WarehouseChart({
  warehouses,
  totalStock,
}: WarehouseChartProps) {
  let currentPercentage = 0;

  const gradientSegments = warehouses.map((warehouse, index) => {
    const start = currentPercentage;
    const end = currentPercentage + warehouse.percentage;

    currentPercentage = end;

    return `${colors[index % colors.length]} ${start}% ${end}%`;
  });

  const gradient =
    warehouses.length > 0
      ? `conic-gradient(${gradientSegments.join(", ")})`
      : "var(--border)";

  return (
    <article className="card min-w-0 overflow-hidden rounded-2xl p-5 md:p-6">
      {/* Header */}
      <div className="mb-6 border-b border-[var(--border)] pb-5">
        <h2 className="text-lg font-bold tracking-tight text-[var(--text)]">
          Stock by Warehouse
        </h2>

        <p className="mt-1 text-sm text-[var(--muted)]">
          Inventory distribution across locations
        </p>
      </div>

      {/* Chart and Warehouse List */}
      <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6">
        {/* Donut Chart */}
        <div className="flex justify-center">
          <div
            className="relative grid h-44 w-44 shrink-0 place-items-center rounded-full p-3"
            style={{
              background: gradient,
              boxShadow: "0 8px 24px rgba(118,85,217,0.12)",
            }}
          >
            <div className="grid h-full w-full place-items-center rounded-full bg-[var(--surface)]">
              <div className="text-center">
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--muted)]">
                  Total Stock
                </span>

                <strong className="block text-2xl font-bold tracking-tight text-[var(--text)]">
                  {totalStock.toLocaleString()}
                </strong>

                <span className="mt-1 block text-xs text-[var(--muted)]">
                  Units
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Warehouse Legend */}
        <div className="w-full min-w-0 space-y-4">
          {warehouses.length > 0 ? (
            warehouses.map((warehouse, index) => (
              <div
                key={warehouse.id}
                className="grid grid-cols-[10px_minmax(0,1fr)_auto] items-center gap-3"
              >
                {/* Colour Indicator */}
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: colors[index % colors.length],
                  }}
                />

                {/* Warehouse Name and Quantity */}
                <div className="min-w-0">
                  <p className="whitespace-normal text-sm font-semibold leading-5 text-[var(--text)]">
                    {warehouse.name}
                  </p>

                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {warehouse.stockQuantity.toLocaleString()} units
                  </p>
                </div>

                {/* Percentage */}
                <span className="whitespace-nowrap self-center translate-y-1/2 rounded-lg bg-[var(--accent-light)] px-2.5 py-1.5 text-xs font-bold text-[var(--accent)]">
                  {warehouse.percentage}%
                </span>
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-sm text-[var(--muted)]">
              No warehouse stock available.
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
