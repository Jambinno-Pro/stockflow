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

  // Load saved theme
  useEffect(() => {
    const saved = localStorage.getItem("stockflow-theme");
    setDark(saved === "dark");
  }, []);

  // Apply and save theme
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);

    localStorage.setItem("stockflow-theme", dark ? "dark" : "light");
  }, [dark]);

  // Check authentication on protected pages
  useEffect(() => {
    if (isLoginPage) {
      setAuthChecked(true);
      return;
    }

    const token = sessionStorage.getItem("stockflow_access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setAuthChecked(true);
  }, [isLoginPage, pathname, router]);

  // Login page: render without dashboard layout
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Avoid displaying dashboard before checking the session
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
