/**
 * Centralized route paths and app constants.
 */

export const ROUTES = {
  home: "/",
  login: "/login",
  dashboard: "/dashboard",
  milkcollectorDashboard: "/milkcollector/dashboard",
  milkcollectorCollectionCreate: "/milkcollector/collection/create",
  milkcollectorCollectionView: "/milkcollector/collection/view",
  milkcollectorMilkSupply: "/milkcollector/collection/milk-supply",
  milkcollectorOtherMilk: "/milkcollector/collection/other-milk",
  milkcollectorCalvedDown: "/milkcollector/collection/calved-down",
  milkcollectorAddCow: "/milkcollector/add-cow",
  milkcollectorCowProduction: "/milkcollector/report/cow-production",
  orders: "/orders",
  customers: "/customers",
  executives: "/executives",
  schedulers: "/schedulers",
  products: "/products",
  dgProducts: "/dg-products",
  categories: "/categories",
  holidays: "/holidays",
  feeds: "/feeds",
  smRankings: "/sm-rankings",
  milkCollection: "/milk-collection",
  reports: "/reports",
} as const;

export const REPORT_ROUTES = {
  priceCapturing: `${ROUTES.reports}/price-capturing`,
  vanPerformance: `${ROUTES.reports}/van-performance`,
  skuPerformance: `${ROUTES.reports}/sku-performance`,
  customerPerformance: `${ROUTES.reports}/customer-performance`,
  smAttendance: `${ROUTES.reports}/sm-attendance`,
  outstandingVerification: `${ROUTES.reports}/outstanding-verification`,
  invoiceAgainstOrder: `${ROUTES.reports}/invoice-against-order`,
  productStock: `${ROUTES.reports}/product-stock`,
  auditReport: `${ROUTES.reports}/audit`,
  checkInReport: `${ROUTES.reports}/check-in`,
  dailyReport: `${ROUTES.reports}/daily-report`,
  priceList: `${ROUTES.reports}/price-list`,
  stockCapturingReport: `${ROUTES.reports}/stock-capturing/report`,
  activityReport: `${ROUTES.reports}/stock-capturing/isActivityReport`,
  focusedPack: `${ROUTES.reports}/focused/pack`,
  tgtVsAchieve: `${ROUTES.reports}/tgt-vs-ach`,
  paymentReport: `${ROUTES.reports}/payment/report`,
} as const;

/** Sidebar / hub: optional `adminOnly` hides the link unless user is ADMINHO (Stock Capturing). */
export type ReportMenuItem = { key: string; label: string; adminOnly?: boolean };

export const REPORT_MENU_ITEMS: readonly ReportMenuItem[] = [
  { key: REPORT_ROUTES.priceList, label: "Price List" },
  { key: REPORT_ROUTES.priceCapturing, label: "Price Capturing" },
  { key: REPORT_ROUTES.vanPerformance, label: "Van Performance" },
  { key: REPORT_ROUTES.skuPerformance, label: "SKU Performance" },
  { key: REPORT_ROUTES.customerPerformance, label: "Customer Performance" },
  { key: REPORT_ROUTES.focusedPack, label: "Focused Pack" },
  { key: REPORT_ROUTES.tgtVsAchieve, label: "Tgt Vs Ach Report" },
  { key: REPORT_ROUTES.smAttendance, label: "SM Attendance" },
  { key: REPORT_ROUTES.outstandingVerification, label: "Outstanding Verification" },
  { key: REPORT_ROUTES.invoiceAgainstOrder, label: "Invoice Against Order" },
  { key: REPORT_ROUTES.productStock, label: "Product Stock" },
  { key: REPORT_ROUTES.auditReport, label: "Audit Report" },
  { key: REPORT_ROUTES.checkInReport, label: "Check In Report" },
  { key: REPORT_ROUTES.stockCapturingReport, label: "Stock Capturing", adminOnly: true },
  { key: REPORT_ROUTES.paymentReport, label: "Payment Report", adminOnly: true },
  { key: REPORT_ROUTES.activityReport, label: "Activity Report" },
];

export type UserRole = "ADMINHO" | "SALESMAN" | "SALESMANAGER" | "MILKCOLLECTOR";

const RESTRICTED_ROLES = new Set<UserRole>(["SALESMAN", "SALESMANAGER"]);

export const RESTRICTED_SIDEBAR_KEYS = new Set<string>([
  ROUTES.dashboard,
  ROUTES.orders,
  ROUTES.customers,
  ROUTES.reports,
]);

export const RESTRICTED_REPORT_KEYS = new Set<string>([
  REPORT_ROUTES.priceList,
  REPORT_ROUTES.vanPerformance,
  REPORT_ROUTES.skuPerformance,
  REPORT_ROUTES.customerPerformance,
  REPORT_ROUTES.focusedPack,
  REPORT_ROUTES.tgtVsAchieve,
  REPORT_ROUTES.smAttendance,
  REPORT_ROUTES.invoiceAgainstOrder,
  REPORT_ROUTES.productStock,
  REPORT_ROUTES.activityReport,
]);

const RESTRICTED_ALLOWED_PATHS = [
  ROUTES.dashboard,
  ROUTES.orders,
  ROUTES.customers,
  REPORT_ROUTES.priceList,
  REPORT_ROUTES.vanPerformance,
  REPORT_ROUTES.skuPerformance,
  REPORT_ROUTES.customerPerformance,
  REPORT_ROUTES.focusedPack,
  REPORT_ROUTES.tgtVsAchieve,
  REPORT_ROUTES.smAttendance,
  REPORT_ROUTES.invoiceAgainstOrder,
  REPORT_ROUTES.productStock,
  REPORT_ROUTES.activityReport,
] as const;

export function isRestrictedRole(role?: string | null): role is UserRole {
  if (!role) return false;
  return RESTRICTED_ROLES.has(role as UserRole);
}

/** Milk Collection Manager — Angular exposes only milk collection in the sidebar. */
export function isMcmRole(role?: string | null): boolean {
  return role === "MCM";
}

export function isMilkcollectorRole(role?: string | null): boolean {
  return role === "MILKCOLLECTOR";
}

const MCM_ALLOWED_PATHS = [ROUTES.milkCollection] as const;
const MILKCOLLECTOR_ALLOWED_PATHS = [
  ROUTES.milkcollectorDashboard,
  ROUTES.milkcollectorCollectionCreate,
  ROUTES.milkcollectorCollectionView,
  ROUTES.milkcollectorMilkSupply,
  ROUTES.milkcollectorOtherMilk,
  ROUTES.milkcollectorCalvedDown,
  ROUTES.milkcollectorAddCow,
  ROUTES.milkcollectorCowProduction,
] as const;

export function getDefaultRouteForRole(role?: string | null): string {
  if (isMilkcollectorRole(role)) return ROUTES.milkcollectorDashboard;
  if (isMcmRole(role)) return ROUTES.milkCollection;
  return ROUTES.dashboard;
}

export function isPathAllowedForRole(pathname: string, role?: string | null): boolean {
  if (isMilkcollectorRole(role)) {
    return MILKCOLLECTOR_ALLOWED_PATHS.some(
      (basePath) => pathname === basePath || pathname.startsWith(`${basePath}/`),
    );
  }

  if (isMcmRole(role)) {
    return MCM_ALLOWED_PATHS.some(
      (basePath) => pathname === basePath || pathname.startsWith(`${basePath}/`),
    );
  }

  /** Stock Capturing report is ADMINHO-only (matches Angular sidebar). */
  if (
    (pathname === REPORT_ROUTES.stockCapturingReport ||
      pathname.startsWith(`${REPORT_ROUTES.stockCapturingReport}/`)) &&
    role !== "ADMINHO"
  ) {
    return false;
  }

  /** Payment Report is ADMINHO-only (matches Angular sidebar). */
  if (
    (pathname === REPORT_ROUTES.paymentReport ||
      pathname.startsWith(`${REPORT_ROUTES.paymentReport}/`)) &&
    role !== "ADMINHO"
  ) {
    return false;
  }

  if (!isRestrictedRole(role)) return true;

  return RESTRICTED_ALLOWED_PATHS.some(
    (basePath) => pathname === basePath || pathname.startsWith(`${basePath}/`),
  );
}

export const APP_NAME = "Dairygold";
