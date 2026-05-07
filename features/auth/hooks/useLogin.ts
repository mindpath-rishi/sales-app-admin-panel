"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import { login as loginApi, type LoginCredentials } from "@/features/auth/services/auth.service";
import { getDefaultRouteForRole } from "@/core/utils/constants";
import { storageService } from "@/core/services/storage.service";
import { navigationLoaderService } from "@/core/services/navigation-loader.service";

export function useLogin() {
  const router = useRouter();
  const { login: setAuth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      setIsLoading(true);
      try {
        const res = await loginApi(credentials);
        setAuth(res.accessToken, res.refreshToken, res.user);
        storageService.setUser(res.details);
        toastService.success("Logged in successfully");
        navigationLoaderService.show();
        router.push(getDefaultRouteForRole(res.user.userType));
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Login failed";
        toastService.error(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [setAuth, router]
  );

  return { login, isLoading };
}
