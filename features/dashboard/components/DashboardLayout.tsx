"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "@/shared/components/Sidebar/Sidebar";
import { Navbar } from "@/shared/components/Navbar/Navbar";
import {
  useDashboardStats,
  type UseDashboardStatsResult,
} from "@/features/dashboard/hooks/useDashboardStats";

type DashboardLayoutProps = {
  children:
    | React.ReactNode
    | ((stats: UseDashboardStatsResult) => React.ReactNode);
};

const SIDEBAR_STORAGE_KEY = "dashboard-sidebar-collapsed";

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const stats = useDashboardStats();
  const { onDateRangeChange } = stats;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === "true") {
      setCollapsed(true);
    }

    const mediaQuery = window.matchMedia("(max-width: 768px)");

    const handleChange = (event: MediaQueryListEvent | MediaQueryList) => {
      const matches =
        "matches" in event ? event.matches : (event as MediaQueryList).matches;
      setIsMobile(matches);
    };

    handleChange(mediaQuery);
    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const handleCollapsedChange = (next: boolean) => {
    setCollapsed(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    }
  };

  const openMobileSidebar = () => setMobileSidebarOpen(true);
  const closeMobileSidebar = () => setMobileSidebarOpen(false);

  return (
    <div className="flex min-h-screen bg-page overflow-x-hidden">
      {!isMobile && (
        <Sidebar
          collapsed={collapsed}
          onCollapsedChange={handleCollapsedChange}
          variant="desktop"
        />
      )}

      <div className="flex min-h-screen flex-1 min-w-0 flex-col">
        <Navbar
          onOpenSidebar={isMobile ? openMobileSidebar : undefined}
          onDateRangeChange={onDateRangeChange}
        />
        <main className="flex-1 bg-page p-6">
          {typeof children === "function"
            ? (children as (s: UseDashboardStatsResult) => React.ReactNode)(
                stats,
              )
            : children}
        </main>
      </div>

      {isMobile && mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={closeMobileSidebar}
          />
          <div className="relative z-50 w-[240px] max-w-full">
            <Sidebar
              collapsed={false}
              onCollapsedChange={handleCollapsedChange}
              variant="mobile"
            />
          </div>
        </div>
      )}
    </div>
  );
}
