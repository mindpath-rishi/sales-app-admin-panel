const PROD_BASE_PATH = "/dairygold";

export function withBasePath(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const basePath = getBasePath();
  return `${basePath}${normalizedPath}`;
}

export function getBasePath(): string {
  if (typeof window !== "undefined") {
    const pathname = window.location.pathname;
    if (pathname === PROD_BASE_PATH || pathname.startsWith(`${PROD_BASE_PATH}/`)) {
      return PROD_BASE_PATH;
    }
  }
  return process.env.NODE_ENV === "production" ? PROD_BASE_PATH : "";
}
