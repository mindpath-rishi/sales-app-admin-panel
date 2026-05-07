/**
 * Safe localStorage/sessionStorage access with SSR guard.
 * Helpers for accessToken, refreshToken, theme.
 */

const isClient = typeof window !== "undefined";

const storage = {
  getItem(key: string): string | null {
    if (!isClient) return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    if (!isClient) return;
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore
    }
  },
  removeItem(key: string): void {
    if (!isClient) return;
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore
    }
  },
};

const KEYS = {
  accessToken: "app_access_token",
  refreshToken: "app_refresh_token",
  theme: "app_theme",
  user: "app_user",
} as const;

export const storageService = {
  getAccessToken(): string | null {
    return storage.getItem(KEYS.accessToken);
  },
  setAccessToken(value: string): void {
    storage.setItem(KEYS.accessToken, value);
  },
  removeAccessToken(): void {
    storage.removeItem(KEYS.accessToken);
  },

  getRefreshToken(): string | null {
    return storage.getItem(KEYS.refreshToken);
  },
  setRefreshToken(value: string): void {
    storage.setItem(KEYS.refreshToken, value);
  },
  removeRefreshToken(): void {
    storage.removeItem(KEYS.refreshToken);
  },

  getTheme(): "light" | "dark" | null {
    const v = storage.getItem(KEYS.theme);
    if (v === "light" || v === "dark") return v;
    return null;
  },
  setTheme(value: "light" | "dark"): void {
    storage.setItem(KEYS.theme, value);
  },

  getUser<T = unknown>(): T | null {
    const raw = storage.getItem(KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setUser(value: unknown): void {
    try {
      storage.setItem(KEYS.user, JSON.stringify(value));
    } catch {
      // ignore
    }
  },
  removeUser(): void {
    storage.removeItem(KEYS.user);
  },

  clearAuth(): void {
    storage.removeItem(KEYS.accessToken);
    storage.removeItem(KEYS.refreshToken);
    storage.removeItem(KEYS.user);
  },
};
