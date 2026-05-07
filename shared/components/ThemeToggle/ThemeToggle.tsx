"use client";

import { useTheme } from "@/core/hooks/useTheme";
import { useTranslations } from "next-intl";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";

type ThemeToggleProps = {
  /** Use "onDark" when the toggle is on a dark background (e.g. login right panel) */
  variant?: "default" | "onDark";
};

export function ThemeToggle({ variant = "default" }: ThemeToggleProps) {
  const t = useTranslations("common");
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === "dark";
  const label = isDark ? t("switchToLight") : t("switchToDark");

  const iconClass =
    variant === "onDark"
      ? "text-white"
      : "text-[var(--brand)]";

  const buttonClass =
    variant === "onDark"
      ? "flex items-center justify-center rounded-full border border-white/20 bg-white/10 p-2 transition-colors hover:bg-white/20"
      : "icon-button theme-toggle-default";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      className={buttonClass}
    >
      {isDark ? (
        <SunOutlined className={`text-lg ${iconClass}`} />
      ) : (
        <MoonOutlined className={`text-lg ${iconClass}`} />
      )}
    </button>
  );
}
