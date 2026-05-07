"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/core/providers/AuthProvider";
import { getDefaultRouteForRole, isPathAllowedForRole, ROUTES } from "@/core/utils/constants";

type RouteGuardProps = {
  children: React.ReactNode;
};

/**
 * Wraps protected content; redirects to login if not authenticated.
 */
export function RouteGuard({ children }: RouteGuardProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? ROUTES.home;

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(ROUTES.login);
      return;
    }

    if (!isPathAllowedForRole(pathname, user?.userType ?? null)) {
      router.replace(getDefaultRouteForRole(user?.userType));
    }
  }, [isAuthenticated, isLoading, pathname, router, user?.userType]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span>Loading...</span>
      </div>
    );
  }

  if (isAuthenticated && !isPathAllowedForRole(pathname, user?.userType ?? null)) {
    return null;
  }

  return <>{children}</>;
}
