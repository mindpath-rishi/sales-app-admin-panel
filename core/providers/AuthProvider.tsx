"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { storageService } from "@/core/services/storage.service";
import type { UserDetails } from "@/features/auth/services/auth.service";
import { navigationLoaderService } from "@/core/services/navigation-loader.service";
import { ROUTES } from "@/core/utils/constants";

export type User = UserDetails;

type AuthContextValue = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
  setUser: (user: User | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = storageService.getAccessToken();
    const storedDetails = storageService.getUser<UserDetails>();
    if (token && storedDetails) {
      setUser(storedDetails);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback((accessToken: string, refreshToken: string, userData: User) => {
    storageService.setAccessToken(accessToken);
    storageService.setRefreshToken(refreshToken);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    navigationLoaderService.show();
    storageService.clearAuth();
    setUser(null);
    router.replace(ROUTES.login);
  }, [router]);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
