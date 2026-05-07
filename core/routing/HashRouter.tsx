"use client";

/**
 * Helper for static hosting: if your host does not support SPA fallback
 * (e.g. every path returns index.html), use hash-based routing instead.
 *
 * Example: /dashboard -> /#/dashboard
 * In that case, use window.location.hash for navigation and read hash in RouteGuard/pages.
 *
 * Next.js App Router uses path-based routes by default. For static export,
 * ensure your host is configured to serve index.html for all routes (e.g. vercel, netlify do this).
 * If you must use hash routing, replace Link hrefs with hash paths and handle hash in a wrapper.
 */

export const HASH_BASE = "#";

export function getHashPath(): string {
  if (typeof window === "undefined") return "/";
  const hash = window.location.hash.slice(1) || "/";
  return hash.startsWith("/") ? hash : `/${hash}`;
}

export function navigateToHash(path: string): void {
  if (typeof window === "undefined") return;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  window.location.hash = normalized;
}
