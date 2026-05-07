"use client";

import { Spin } from "antd";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { navigationLoaderService } from "@/core/services/navigation-loader.service";

const NAVIGATION_LOADER_TIMEOUT_MS = 30000;

export function GlobalNavigationLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const previousPathnameRef = useRef(pathname);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => navigationLoaderService.subscribe(setVisible), []);

  useEffect(() => {
    if (pathname !== previousPathnameRef.current) {
      previousPathnameRef.current = pathname;
      navigationLoaderService.hide();
    }
  }, [pathname]);

  useEffect(() => {
    if (!visible) {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      return;
    }

    timeoutRef.current = window.setTimeout(() => {
      navigationLoaderService.hide();
    }, NAVIGATION_LOADER_TIMEOUT_MS);

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="sb-global-navigation-loader"
      role="status"
      aria-live="polite"
      aria-label="Loading..."
    >
      <div className="sb-global-navigation-loader__content">
        <Spin size="large" />
        <span className="sb-global-navigation-loader__label">Loading...</span>
      </div>
    </div>
  );
}
