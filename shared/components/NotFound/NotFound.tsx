"use client";

import { useTranslations } from "next-intl";
import { Button, Result } from "antd";
import Link from "next/link";
import { ROUTES } from "@/core/utils/constants";

export function NotFound() {
  const t = useTranslations("notFound");

  return (
    <Result
      status="404"
      title={t("title")}
      subTitle={t("description")}
      extra={
        <Link href={ROUTES.home}>
          <Button type="primary">{t("backHome")}</Button>
        </Link>
      }
    />
  );
}
