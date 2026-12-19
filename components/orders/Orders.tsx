"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";

import { getOrders, updateOrderStatus, type Order } from "@/lib/ordersApi";

import OrderModal from "./OrderModal";
import OrderTable from "./OrderTable";

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const loadOrders = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load orders.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleOrderCreated = async (order: Order) => {
    setOrders((current) => [order, ...current]);
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      setError("");

      await updateOrderStatus(id, { status });

      setOrders((current) =>
        current.map((order) =>
          order.id === id ? { ...order, status } : order,
        ),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update order status.",
      );
    }
  };

  const query = search.trim().toLowerCase();

  const filteredOrders = orders.filter((order) => {
    if (!query) return true;

    return (
      order.orderNumber.toLowerCase().includes(query) ||
      order.customerName.toLowerCase().includes(query) ||
      order.status.toLowerCase().includes(query) ||
      order.items.some(
        (item) =>
          item.product.toLowerCase().includes(query) ||
          item.sku.toLowerCase().includes(query),
      )
    );
  });

  return (
    <>
      <main className="px-4 py-6 md:px-7 md:py-7">
        {/* Page Header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] md:text-[28px]">
              Orders
            </h1>

            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Manage customer orders and track their progress.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:brightness-95 active:scale-[0.98]"
          >
            <Plus size={18} strokeWidth={2.2} />
            New Order
          </button>
        </div>

        {/* Orders Toolbar */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
          <div className="relative w-full sm:max-w-md">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by order, customer, product or SKU..."
              className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] pl-10 pr-4 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
            />
          </div>

          <button
            type="button"
            onClick={() => loadOrders(true)}
            disabled={refreshing}
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:bg-[var(--accent-light)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin text-[var(--accent)]" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300">
            {error}
          </div>
        )}

        {/* Orders Content */}
        {loading ? (
          <div className="card flex min-h-[300px] items-center justify-center rounded-2xl">
            <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
              <RefreshCw
                size={17}
                className="animate-spin text-[var(--accent)]"
              />
              Loading orders...
            </div>
          </div>
        ) : (
          <OrderTable
            orders={filteredOrders}
            onStatusChange={handleStatusChange}
          />
        )}

        {/* Results Footer */}
        {!loading && (
          <div className="mt-4 flex items-center justify-between px-1">
            <p className="text-xs font-medium text-[var(--muted)]">
              Showing{" "}
              <span className="font-bold text-[var(--text)]">
                {filteredOrders.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-[var(--text)]">
                {orders.length}
              </span>{" "}
              {orders.length === 1 ? "order" : "orders"}
            </p>
          </div>
        )}
      </main>

      <OrderModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleOrderCreated}
      />
    </>
  );
}
