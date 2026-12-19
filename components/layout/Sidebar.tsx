"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, X, ChevronLeft } from "lucide-react";

import { mainNav, inventoryNav, systemNav } from "@/lib/navigation";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export default function Sidebar({
  open,
  onClose,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = sessionStorage.getItem("stockflow_access_token");

    if (!token) return;

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      setIsAdmin(payload.role === "Administrator");
    } catch {
      setIsAdmin(false);
    }
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavItems = (items: typeof mainNav) => (
    <div className="space-y-1.5">
      {items.map(({ label, icon: Icon, href }) => {
        const active = isActive(href);

        return (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={[
              "group relative flex h-12 w-full items-center rounded-xl",
              collapsed ? "justify-center px-0" : "gap-3 px-4",
              "text-sm transition-all duration-200",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/60",
              active
                ? "!bg-white !text-[#7655d9] font-semibold shadow-sm"
                : "!text-white/85 hover:!bg-[#7655d9] hover:!text-white",
            ].join(" ")}
          >
            <Icon
              size={20}
              strokeWidth={active ? 2.3 : 1.9}
              className="shrink-0"
            />

            {!collapsed && <span className="truncate">{label}</span>}

            {collapsed && (
              <span className="pointer-events-none absolute left-[calc(100%+12px)] z-[70] whitespace-nowrap rounded-lg bg-gray-900 px-3 py-2 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                {label}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  const renderSection = (title: string, items: typeof mainNav) => (
    <div>
      {!collapsed && (
        <div className="mb-3 px-4 text-[10px] font-bold tracking-[0.18em] text-white/55">
          {title}
        </div>
      )}

      {renderNavItems(items)}
    </div>
  );

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={[
          "fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]",
          "transition-opacity duration-300 md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        ].join(" ")}
      />

      <aside
        aria-label="Main navigation"
        className={[
          "fixed inset-y-0 left-0 z-50 flex flex-col",
          collapsed ? "w-[90px]" : "w-[260px]",
          "bg-[var(--sidebar)] px-4 py-6 text-white",
          "transition-[width,transform] duration-300 ease-in-out",
          "md:relative md:inset-auto md:z-auto md:h-auto md:min-h-full md:shrink-0 md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div
          className={[
            "mb-10 flex min-h-[52px] items-center",
            collapsed ? "justify-center" : "justify-between px-1",
          ].join(" ")}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
            >
              <Boxes size={24} strokeWidth={2} />
            </button>

            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-lg font-bold tracking-tight text-white">
                  StockFlow
                </div>
                <div className="truncate text-xs text-white/65">
                  Inventory System
                </div>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              className="hidden rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white md:block"
            >
              <ChevronLeft size={19} />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="absolute right-2 top-2 rounded-lg p-2 text-white/80 transition hover:bg-white/10 md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="scrollbar flex-1 space-y-8 overflow-y-auto overflow-x-hidden [scrollbar-width:none] hover:[scrollbar-width:thin] [&::-webkit-scrollbar]:w-0 hover:[&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20">
          {renderSection("MAIN", mainNav)}
          {renderSection("INVENTORY", inventoryNav)}
          {renderSection(
            "SYSTEM",
            systemNav.filter(
              (item) =>
                (item.href !== "/users" && item.href !== "/settings") ||
                isAdmin,
            ),
          )}
        </nav>
      </aside>
    </>
  );
}
