"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "@/shared/components/Sidebar/Sidebar";
import { Navbar } from "@/shared/components/Navbar/Navbar";

const SIDEBAR_STORAGE_KEY = "dashboard-sidebar-collapsed";

type CategoriesLayoutProps = {
  children: React.ReactNode;
};

export function CategoriesLayout({ children }: CategoriesLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === "true") setCollapsed(true);
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const handleChange = (event: MediaQueryListEvent | MediaQueryList) => {
      const matches = "matches" in event ? event.matches : (event as MediaQueryList).matches;
      setIsMobile(matches);
    };
    handleChange(mediaQuery);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleCollapsedChange = (next: boolean) => {
    setCollapsed(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
    }
  };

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
        <Navbar onOpenSidebar={isMobile ? () => setMobileSidebarOpen(true) : undefined} />
        <main className="flex-1 bg-page p-6">{children}</main>
      </div>
      {isMobile && mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden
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
