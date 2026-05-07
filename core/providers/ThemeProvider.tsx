"use client";

import { ConfigProvider } from "antd";
import { ThemeProvider as ThemeContextProvider, useTheme } from "@/core/hooks/useTheme";

function AntdThemeConfig({ children }: { children: React.ReactNode }) {
  const { themeConfig } = useTheme();
  return <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeContextProvider>
      <AntdThemeConfig>{children}</AntdThemeConfig>
    </ThemeContextProvider>
  );
}
