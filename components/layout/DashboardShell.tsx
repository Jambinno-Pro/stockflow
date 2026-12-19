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
    document.documentElement.setAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    localStorage.setItem("stockflow-theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    setAuthChecked(false);

    if (isLoginPage) {
      setAuthChecked(true);
      return;
    }

    if (!isAdminPage) {
      setAuthChecked(true);
      return;
    }

    const token = sessionStorage.getItem("stockflow_access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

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
    <div className="min-h-screen bg-[var(--background)] p-0 md:p-5 lg:p-7">
      <div className="relative mx-auto flex min-h-[calc(100vh-56px)] max-w-[1800px] overflow-hidden rounded-none bg-[var(--sidebar)] p-0 shadow-2xl shadow-purple-950/10 md:rounded-[30px] md:p-2.5">
        <Sidebar
          open={open}
          onClose={() => setOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        />

        <div className="flex min-h-[calc(100vh-76px)] min-w-0 flex-1 flex-col overflow-hidden rounded-none bg-[var(--surface)] transition-all duration-300 md:rounded-[23px]">
          <Topbar
            onMenu={() => setOpen(true)}
            onTheme={() => setDark((prev) => !prev)}
            dark={dark}
          />

          <main className="min-w-0 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
