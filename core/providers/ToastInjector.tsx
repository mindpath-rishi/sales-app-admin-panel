"use client";

import { useEffect } from "react";
import { App } from "antd";
import { toastService } from "@/core/services/toast.service";

function ToastInjectorInner({ children }: { children: React.ReactNode }) {
  const { message } = App.useApp();

  useEffect(() => {
    toastService.setApi({
      success: (content) => message.success(content),
      error: (content) => message.error(content),
      info: (content) => message.info(content),
    });
  }, [message]);

  return <>{children}</>;
}

/**
 * Renders AntD App and injects message into toastService
 * so interceptors and features can show toasts.
 */
export function ToastInjector({ children }: { children: React.ReactNode }) {
  return (
    <App>
      <ToastInjectorInner>{children}</ToastInjectorInner>
    </App>
  );
}
