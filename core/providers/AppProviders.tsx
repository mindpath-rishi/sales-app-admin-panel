"use client";

import { AntdRegistry } from "@ant-design/nextjs-registry";
import { NextIntlClientProvider } from "next-intl";
import { AuthProvider } from "@/core/providers/AuthProvider";
import { GlobalNavigationLoader } from "@/core/providers/GlobalNavigationLoader";
import { ThemeProvider } from "@/core/providers/ThemeProvider";
import { ThemeSync } from "@/core/providers/ThemeSync";
import { ToastInjector } from "@/core/providers/ToastInjector";
import en from "@/core/locale/en.json";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <NextIntlClientProvider locale="en" messages={en} timeZone="UTC">
        <ThemeProvider>
          <ThemeSync />
          <AuthProvider>
            <ToastInjector>
              <GlobalNavigationLoader />
              {children}
            </ToastInjector>
          </AuthProvider>
        </ThemeProvider>
      </NextIntlClientProvider>
    </AntdRegistry>
  );
}
