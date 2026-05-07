"use client";

import { useEffect } from "react";
import { useTheme } from "@/core/hooks/useTheme";

/**
 * Syncs theme to document (e.g. data-theme or class) to avoid flash.
 * Must run inside ThemeProvider.
 */
export function ThemeSync() {
  const { theme } = useTheme();

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  }, [theme]);

  return null;
}
