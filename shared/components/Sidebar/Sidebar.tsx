"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AppstoreOutlined,
  BarChartOutlined,
  CalendarOutlined,
  CarryOutOutlined,
  ExperimentOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  NotificationOutlined,
  ShoppingCartOutlined,
  TagsOutlined,
  TeamOutlined,
  TrophyOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Layout, Menu } from "antd";
import type { MenuProps } from "antd";
import { useAuth } from "@/core/hooks/useAuth";
import { withBasePath } from "@/core/routing/basePath";
import {
  isMilkcollectorRole,
  isMcmRole,
  isRestrictedRole,
  REPORT_MENU_ITEMS,
  REPORT_ROUTES,
  RESTRICTED_REPORT_KEYS,
  RESTRICTED_SIDEBAR_KEYS,
  ROUTES,
} from "@/core/utils/constants";
import { navigationLoaderService } from "@/core/services/navigation-loader.service";

type SidebarProps = {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  className?: string;
  variant?: "desktop" | "mobile";
};

const { Sider } = Layout;
const REPORTS_SUBMENU_KEY = "reports-submenu";

export function Sidebar({
  collapsed,
  onCollapsedChange,
  variant = "desktop",
  className = "",
}: SidebarProps) {
  const visibilityClass = variant === "mobile" ? "block md:hidden" : "hidden md:block";
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const { user } = useAuth();
  const isDesktop = variant === "desktop";
  const restrictedRole = isRestrictedRole(user?.userType ?? null);
  const mcmRole = isMcmRole(user?.userType ?? null);
  const milkcollectorRole = isMilkcollectorRole(user?.userType ?? null);
  const isReportRoute =
    pathname === ROUTES.reports || pathname.startsWith(`${ROUTES.reports}/`);

  const [openKeys, setOpenKeys] = useState<string[]>(
    isReportRoute && !collapsed ? [REPORTS_SUBMENU_KEY] : [],
  );

  useEffect(() => {
    if (collapsed) {
      setOpenKeys([]);
      return;
    }

    if (isReportRoute) {
      setOpenKeys((prev) =>
        prev.includes(REPORTS_SUBMENU_KEY) ? prev : [REPORTS_SUBMENU_KEY],
      );
    }
  }, [collapsed, isReportRoute]);

  const visibleReportMenuItems = useMemo((): { key: string; label: string }[] => {
    const includeAdminOnly = (item: (typeof REPORT_MENU_ITEMS)[number]) =>
      !item.adminOnly || user?.userType === "ADMINHO";

    const base = !restrictedRole
      ? REPORT_MENU_ITEMS.filter(includeAdminOnly)
      : REPORT_MENU_ITEMS.filter((item) => RESTRICTED_REPORT_KEYS.has(item.key));
    const items: { key: string; label: string }[] = base.map((i) => ({
      key: i.key,
      label: i.label,
    }));
    if (!restrictedRole && user?.userType === "ADMINHO") {
      items.push({ key: REPORT_ROUTES.dailyReport, label: "Daily Report" });
    }
    return items;
  }, [restrictedRole, user?.userType]);

  const selectedKey = useMemo(() => {
    const matchingReport = visibleReportMenuItems.find(
      (item) => pathname === item.key || pathname.startsWith(`${item.key}/`),
    );
    if (matchingReport) return matchingReport.key;
    if (pathname.startsWith(ROUTES.orders)) return ROUTES.orders;
    if (pathname.startsWith(ROUTES.customers)) return ROUTES.customers;
    if (pathname.startsWith(ROUTES.executives)) return ROUTES.executives;
    if (pathname.startsWith(ROUTES.schedulers)) return ROUTES.schedulers;
    if (pathname.startsWith(ROUTES.feeds)) return ROUTES.feeds;
    if (pathname.startsWith(ROUTES.smRankings)) return ROUTES.smRankings;
    if (pathname.startsWith(ROUTES.products)) return ROUTES.products;
    if (pathname.startsWith(ROUTES.dgProducts)) return ROUTES.dgProducts;
    if (pathname.startsWith(ROUTES.categories)) return ROUTES.categories;
    if (pathname.startsWith(ROUTES.holidays)) return ROUTES.holidays;
    if (pathname.startsWith(ROUTES.milkcollectorDashboard)) return ROUTES.milkcollectorDashboard;
    if (pathname.startsWith(ROUTES.milkcollectorCollectionCreate)) return ROUTES.milkcollectorCollectionCreate;
    if (pathname.startsWith(ROUTES.milkcollectorCollectionView)) return ROUTES.milkcollectorCollectionView;
    if (pathname.startsWith(ROUTES.milkcollectorMilkSupply)) return ROUTES.milkcollectorMilkSupply;
    if (pathname.startsWith(ROUTES.milkcollectorOtherMilk)) return ROUTES.milkcollectorOtherMilk;
    if (pathname.startsWith(ROUTES.milkcollectorCalvedDown)) return ROUTES.milkcollectorCalvedDown;
    if (pathname.startsWith(ROUTES.milkcollectorAddCow)) return ROUTES.milkcollectorAddCow;
    if (pathname.startsWith(ROUTES.milkcollectorCowProduction)) return ROUTES.milkcollectorCowProduction;
    if (pathname.startsWith(ROUTES.milkCollection)) return ROUTES.milkCollection;
    if (pathname === ROUTES.dashboard) return ROUTES.dashboard;
    return undefined;
  }, [pathname, visibleReportMenuItems]);

  const prefetchRoutes = useMemo(() => {
    if (milkcollectorRole) {
      return [
        ROUTES.milkcollectorDashboard,
        ROUTES.milkcollectorCollectionCreate,
        ROUTES.milkcollectorCollectionView,
        ROUTES.milkcollectorMilkSupply,
        ROUTES.milkcollectorOtherMilk,
        ROUTES.milkcollectorCalvedDown,
        ROUTES.milkcollectorAddCow,
        ROUTES.milkcollectorCowProduction,
      ];
    }
    if (mcmRole) return [ROUTES.milkCollection];

    const allRoutes = [
      ROUTES.dashboard,
      ROUTES.orders,
      ROUTES.customers,
      ROUTES.executives,
      ROUTES.schedulers,
      ROUTES.feeds,
      ROUTES.smRankings,
      ROUTES.milkCollection,
      ROUTES.products,
      ROUTES.dgProducts,
      ROUTES.categories,
      ROUTES.holidays,
      ROUTES.reports,
      ...REPORT_MENU_ITEMS.map((r) => r.key),
      REPORT_ROUTES.stockCapturingReport,
      REPORT_ROUTES.focusedPack,
      REPORT_ROUTES.tgtVsAchieve,
      REPORT_ROUTES.activityReport,
      ...(user?.userType === "ADMINHO"
        ? [REPORT_ROUTES.dailyReport, REPORT_ROUTES.paymentReport]
        : []),
    ];

    if (!restrictedRole) return allRoutes;
    return allRoutes.filter((route) => {
      if (route === ROUTES.reports) return true;
      if (route.startsWith(`${ROUTES.reports}/`)) {
        return RESTRICTED_REPORT_KEYS.has(route);
      }
      return RESTRICTED_SIDEBAR_KEYS.has(route);
    });
  }, [restrictedRole, mcmRole, milkcollectorRole, user?.userType]);

  useEffect(() => {
    prefetchRoutes.forEach((href) => {
      router.prefetch(href);
    });
  }, [prefetchRoutes, router]);

  const items: MenuProps["items"] = useMemo(() => {
    if (mcmRole) {
      return [
        {
          key: ROUTES.milkCollection,
          label: "Milk Collection",
          icon: <ExperimentOutlined />,
        } satisfies NonNullable<MenuProps["items"]>[number],
      ];
    }

    if (milkcollectorRole) {
      return [
        {
          key: ROUTES.milkcollectorDashboard,
          label: "Dashboard",
          icon: <AppstoreOutlined />,
        },
        {
          key: ROUTES.milkcollectorCollectionCreate,
          label: "Create Collection",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorCollectionView,
          label: "Cow Milk Collection",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorMilkSupply,
          label: "Milk Supply",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorOtherMilk,
          label: "Other Cow Milk",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorCalvedDown,
          label: "Calved Down",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorAddCow,
          label: "Add Cows",
          icon: <ExperimentOutlined />,
        },
        {
          key: ROUTES.milkcollectorCowProduction,
          label: "Cow Production",
          icon: <BarChartOutlined />,
        },
      ];
    }

    const allItems: MenuProps["items"] = [
      {
        key: ROUTES.dashboard,
        label: "Dashboard",
        icon: <AppstoreOutlined />,
      },
      {
        key: ROUTES.orders,
        label: "Orders",
        icon: <ShoppingCartOutlined />,
      },
      {
        key: ROUTES.customers,
        label: "Customers",
        icon: <UserOutlined />,
      },
      {
        key: ROUTES.executives,
        label: "Executives",
        icon: <TeamOutlined />,
      },
      {
        key: ROUTES.schedulers,
        label: "Schedulers",
        icon: <CalendarOutlined />,
      },
      ...(user?.userType === "ADMINHO"
        ? [
            {
              key: ROUTES.feeds,
              label: "Feeds",
              icon: <NotificationOutlined />,
            } satisfies NonNullable<MenuProps["items"]>[number],
            {
              key: ROUTES.smRankings,
              label: "SM Rankings",
              icon: <TrophyOutlined />,
            } satisfies NonNullable<MenuProps["items"]>[number],
            {
              key: ROUTES.milkCollection,
              label: "Milk Collection",
              icon: <ExperimentOutlined />,
            } satisfies NonNullable<MenuProps["items"]>[number],
            {
              key: ROUTES.holidays,
              label: "Holidays",
              icon: <CarryOutOutlined />,
            } satisfies NonNullable<MenuProps["items"]>[number],
          ]
        : []),
      {
        key: ROUTES.products,
        label: "Products",
        icon: <TagsOutlined />,
      },
      {
        key: ROUTES.dgProducts,
        label: "DG Products",
        icon: <TagsOutlined />,
      },
      {
        key: ROUTES.categories,
        label: "Categories",
        icon: <AppstoreOutlined />,
      },
      {
        key: REPORTS_SUBMENU_KEY,
        label: "Reports",
        icon: <BarChartOutlined />,
        children: visibleReportMenuItems.map((report) => ({
          key: report.key,
          label: report.label,
        })),
      },
    ];

    if (!restrictedRole) return allItems;

    return allItems.filter((item) => {
      if (!item || typeof item !== "object" || !("key" in item)) return false;
      const key = item.key;
      return typeof key === "string" && (key === REPORTS_SUBMENU_KEY || RESTRICTED_SIDEBAR_KEYS.has(key));
    });
  }, [restrictedRole, user?.userType, visibleReportMenuItems, mcmRole, milkcollectorRole]);

  return (
    <Sider
      className={`sb-sidebar relative min-h-screen flex-shrink-0 border-r ${visibilityClass} ${className}`}
      width={240}
      collapsedWidth={72}
      collapsed={isDesktop ? collapsed : false}
      collapsible={isDesktop}
      onCollapse={(next) => {
        if (isDesktop) onCollapsedChange(next);
      }}
      trigger={
        isDesktop ? (
          <span className="inline-flex items-center justify-center text-base">
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </span>
        ) : null
      }
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-center px-4 py-4">
          <div className="flex items-center justify-center">
            {collapsed ? (
              <Image
                src={withBasePath("/avatar.png")}
                alt="Dairygold"
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-full object-cover object-center"
                priority
              />
            ) : (
              <Image
                src={withBasePath("/avatar.png")}
                alt="Dairygold"
                width={180}
                height={40}
                className="flex flex-wrap object-contain rounded-[100px] h-[80px] w-auto"
                priority
              />
            )}
          </div>
        </div>

        <Menu
          mode="inline"
          theme="dark"
          className="sb-sidebar-menu mt-4 flex-1 border-0 bg-transparent px-2"
          inlineCollapsed={isDesktop ? collapsed : false}
          selectedKeys={selectedKey ? [selectedKey] : []}
          openKeys={collapsed ? [] : openKeys}
          onOpenChange={(keys) => setOpenKeys(keys as string[])}
          onClick={({ key }) => {
            if (typeof key === "string" && key.startsWith("/")) {
              if (key === pathname) return;
              navigationLoaderService.show();
              router.push(key);
            }
          }}
          items={items}
        />
      </div>
    </Sider>
  );
}
