"use client";

import { ChevronDown, ChevronUp, PackageOpen } from "lucide-react";
import { Fragment, useState } from "react";
import type { Order } from "@/lib/ordersApi";

interface OrderTableProps {
  orders: Order[];
  onStatusChange: (id: number, status: string) => Promise<void>;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(amount);
}

function getStatusClasses(status: string) {
  switch (status) {
    case "CONFIRMED":
      return "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/10 dark:bg-blue-500/10 dark:text-blue-300";
    case "PROCESSING":
      return "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-600/10 dark:bg-violet-500/10 dark:text-violet-300";
    case "COMPLETED":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/10 dark:bg-emerald-500/10 dark:text-emerald-300";
    case "CANCELLED":
      return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/10 dark:bg-red-500/10 dark:text-red-300";
    default:
      return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/10 dark:bg-amber-500/10 dark:text-amber-300";
  }
}

export default function OrderTable({
  orders,
  onStatusChange,
}: OrderTableProps) {
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);

  const toggleOrder = (id: number) => {
    setExpandedOrderId((current) => (current === id ? null : id));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] table-fixed text-left text-sm">
          <colgroup>
            <col className="w-[48px]" />
            <col className="w-[160px]" />
            <col className="w-[190px]" />
            <col className="w-[160px]" />
            <col className="w-[100px]" />
            <col className="w-[160px]" />
            <col />
          </colgroup>

          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--background)]">
              <th className="px-3 py-4" />
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Order
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Customer
              </th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Date
              </th>
              <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Items
              </th>
              <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Total
              </th>
              <th className="px-4 py-4 text-center text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                Status
              </th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => {
              const expanded = expandedOrderId === order.id;

              return (
                <Fragment key={order.id}>
                  <tr className="border-b border-[var(--border)] transition-colors hover:bg-[var(--accent-light)]/40">
                    <td className="px-3 py-4">
                      <button
                        type="button"
                        onClick={() => toggleOrder(order.id)}
                        aria-label={
                          expanded ? "Collapse order" : "Expand order"
                        }
                        aria-expanded={expanded}
                        className="grid h-8 w-8 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--accent-light)] hover:text-[var(--accent)]"
                      >
                        {expanded ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>
                    </td>

                    <td className="break-words px-4 py-4 font-semibold text-[var(--accent)]">
                      {order.orderNumber}
                    </td>

                    <td className="break-words px-4 py-4 font-medium text-[var(--text)]">
                      {order.customerName}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[var(--muted)]">
                      {formatDate(order.orderDate)}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-[var(--accent-light)] px-2 py-1 text-xs font-semibold text-[var(--accent)]">
                        {order.items.length}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-right font-semibold text-[var(--text)]">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="px-4 py-4 text-center">
                      <select
                        value={order.status}
                        onChange={(event) =>
                          onStatusChange(order.id, event.target.value)
                        }
                        aria-label={`Status for order ${order.orderNumber}`}
                        className={[
                          "max-w-full cursor-pointer appearance-none rounded-full border-0 px-3 py-1.5",
                          "text-xs font-semibold outline-none transition focus:ring-2 focus:ring-[var(--accent)]/20",
                          getStatusClasses(order.status),
                        ].join(" ")}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PROCESSING">Processing</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                  </tr>

                  {expanded && (
                    <tr className="border-b border-[var(--border)]">
                      <td
                        colSpan={7}
                        className="bg-[var(--background)] px-6 py-5 md:px-8"
                      >
                        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2">
                            <PackageOpen
                              size={17}
                              className="text-[var(--accent)]"
                            />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
                              Order Items
                            </h3>
                          </div>

                          {order.notes && (
                            <p className="max-w-lg text-xs leading-relaxed text-[var(--muted)]">
                              {order.notes}
                            </p>
                          )}
                        </div>

                        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-sm">
                              <thead>
                                <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)]">
                                    Product
                                  </th>
                                  <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--muted)]">
                                    SKU
                                  </th>
                                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--muted)]">
                                    Quantity
                                  </th>
                                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--muted)]">
                                    Unit Price
                                  </th>
                                  <th className="px-4 py-3 text-right text-xs font-semibold text-[var(--muted)]">
                                    Line Total
                                  </th>
                                </tr>
                              </thead>

                              <tbody>
                                {order.items.map((item) => (
                                  <tr
                                    key={item.id}
                                    className="border-b border-[var(--border)] last:border-b-0"
                                  >
                                    <td className="px-4 py-3 font-medium text-[var(--text)]">
                                      {item.product}
                                    </td>
                                    <td className="px-4 py-3 text-[var(--muted)]">
                                      {item.sku}
                                    </td>
                                    <td className="px-4 py-3 text-right text-[var(--text)]">
                                      {item.quantity}
                                    </td>
                                    <td className="px-4 py-3 text-right text-[var(--text)]">
                                      {formatCurrency(item.unitPrice)}
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-[var(--text)]">
                                      {formatCurrency(item.lineTotal)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}

            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center">
                    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--accent-light)] text-[var(--accent)]">
                      <PackageOpen size={23} />
                    </div>

                    <p className="text-sm font-semibold text-[var(--text)]">
                      No orders found
                    </p>

                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Orders will appear here once they have been created.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
