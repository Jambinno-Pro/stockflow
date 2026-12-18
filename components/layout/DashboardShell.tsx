"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const isLoginPage = pathname === "/login";

  const isAdminPage =
    pathname === "/users" ||
    pathname.startsWith("/users/") ||
    pathname === "/settings" ||
    pathname.startsWith("/settings/");

  useEffect(() => {
    const saved = localStorage.getItem("stockflow-theme");
    setDark(saved === "dark");
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("stockflow-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    setAuthChecked(false);

    if (isLoginPage) {
      setAuthChecked(true);
      return;
    }

    // Public pages do not require authentication.
    if (!isAdminPage) {
      setAuthChecked(true);
      return;
    }

    const token = sessionStorage.getItem("stockflow_access_token");

    // Restricted pages require login.
    if (!token) {
      router.replace("/login");
      return;
    }

    // Only Administrators can access Users and Settings.
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));

      if (payload.role !== "Administrator") {
        router.replace("/");
        return;
      }

      setAuthChecked(true);
    } catch {
      sessionStorage.removeItem("stockflow_access_token");
      router.replace("/login");
    }
  }, [isLoginPage, isAdminPage, pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!authChecked) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Sidebar
        open={open}
        onClose={() => setOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div
        className={[
          "min-h-screen transition-[margin] duration-300 ease-in-out",
          sidebarCollapsed ? "md:ml-[76px]" : "md:ml-[260px]",
        ].join(" ")}
      >
        <Topbar
          onMenu={() => setOpen(true)}
          onTheme={() => setDark((prev) => !prev)}
          dark={dark}
        />

        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
