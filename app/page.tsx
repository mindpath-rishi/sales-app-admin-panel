"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/core/hooks/useAuth";
import { getDefaultRouteForRole, ROUTES } from "@/core/utils/constants";

export default function HomePage() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    router.replace(isAuthenticated ? getDefaultRouteForRole(user?.userType) : ROUTES.login);
  }, [isAuthenticated, isLoading, router, user?.userType]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span>Loading...</span>
      </div>
    );
  }
  return null;
}
