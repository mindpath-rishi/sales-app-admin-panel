"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Layout, Modal } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useAuth } from "@/core/hooks/useAuth";
import { ThemeToggle } from "@/shared/components/ThemeToggle/ThemeToggle";
import { DatePicker } from "@/shared/components/DatePicker/DatePicker";

const { Header } = Layout;

type NavbarProps = {
  onOpenSidebar?: () => void;
  onDateRangeChange?: (from: string, to: string) => void;
};

export function Navbar({ onOpenSidebar, onDateRangeChange }: NavbarProps) {
  const tAuth = useTranslations("auth");
  const tCommon = useTranslations("common");
  const { user, logout } = useAuth();
  const displayName = user?.name;
  const [modal, contextHolder] = Modal.useModal();

  const confirmLogout = () => {
    modal.confirm({
      title: "Confirm logout",
      content: "Are you sure you want to log out?",
      okText: tCommon("confirm"),
      cancelText: tCommon("cancel"),
      onOk: () => logout(),
    });
  };

  return (
    <>
      {contextHolder}
      <Header className="flex items-center justify-between bg-surface px-4">
        <div className="flex items-center gap-3" style={{ paddingLeft: "10px" }}>
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            className="mr-2 icon-button h-9 w-9 rounded-md shadow-sm md:hidden"
          >
            <span className="flex h-3 w-4 flex-col justify-between">
              <span className="h-0.5 w-full rounded bg-current" />
              <span className="h-0.5 w-full rounded bg-current" />
              <span className="h-0.5 w-full rounded bg-current" />
            </span>
          </button>
          {displayName && (
            <span className="text-sm font-medium text-neutral-800 dark:text-neutral-100">
              {`Welcome back, ${displayName} 👋`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onDateRangeChange && (
            <DatePicker
              mode="range"
              onChange={(v) =>
                typeof v === "object" && v && onDateRangeChange(v.from, v.to)
              }
              trigger="icon"
              allowClear={false}
            />
          )}
          <ThemeToggle />
          <button
            type="button"
            aria-label={tAuth("logout")}
            onClick={confirmLogout}
            className="icon-button"
          >
            <LogoutOutlined className="text-lg text-neutral-600 dark:text-neutral-300" />
          </button>
        </div>
      </Header>
    </>
  );
}
