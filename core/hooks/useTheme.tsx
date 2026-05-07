"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ThemeConfig } from "antd";
import { getAntdThemeConfig, type ThemeMode } from "@/core/styles/antd-theme";
import { storageService } from "@/core/services/storage.service";

type ThemeContextValue = {
  theme: ThemeMode;
  themeConfig: ThemeConfig;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const defaultTheme: ThemeMode = "light";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return defaultTheme;
  const stored = storageService.getTheme();
  if (stored) return stored;
  return defaultTheme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(defaultTheme);
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setTheme(getInitialTheme());
    setMounted(true);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      storageService.setTheme(next);
      return next;
    });
  }, []);

  const themeConfig = useMemo(() => getAntdThemeConfig(theme), [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: mounted ? theme : defaultTheme,
      themeConfig,
      toggleTheme,
    }),
    [theme, themeConfig, toggleTheme, mounted],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
