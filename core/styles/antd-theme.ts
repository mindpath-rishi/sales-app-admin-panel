import type { ThemeConfig } from "antd";
import { theme } from "antd";

const { darkAlgorithm, defaultAlgorithm } = theme;

export const lightThemeConfig: ThemeConfig = {
  algorithm: defaultAlgorithm,
  token: {
    colorPrimary: "#EBCC8E",
    colorPrimaryHover: "#C49A20",
    colorPrimaryActive: "#B8891A",
    colorTextLightSolid: "#1A1714",
    borderRadius: 6,
  },
};

export const darkThemeConfig: ThemeConfig = {
  algorithm: darkAlgorithm,
  token: {
    colorPrimary: "#EBCC8E",
    colorPrimaryHover: "#C49A20",
    colorPrimaryActive: "#B8891A",
    colorTextLightSolid: "#1A1714",
    borderRadius: 6,
  },
};

export type ThemeMode = "light" | "dark";

export function getAntdThemeConfig(mode: ThemeMode): ThemeConfig {
  return mode === "dark" ? darkThemeConfig : lightThemeConfig;
}
