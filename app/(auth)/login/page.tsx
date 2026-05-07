"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { withBasePath } from "@/core/routing/basePath";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { ThemeToggle } from "@/shared/components/ThemeToggle/ThemeToggle";

export default function LoginPage() {
  const t = useTranslations("auth");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Left panel - logo and theme toggle (desktop) */}
      <div className="login-left-panel relative hidden w-full items-center justify-center border-r border-[#2E2C28] md:flex md:w-1/2">
        <div
          className="absolute inset-0 opacity-100"
          style={{
            background: "radial-gradient(ellipse at center, #2A2218 0%, #1A1714 70%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col items-center justify-center px-12">
          <Image
            src={withBasePath("/avatar.png")}
            alt="Dairygold"
            width={320}
            height={120}
            className="object-contain rounded-[170px]"
            priority
          />
          <p className="login-panel-subtitle mt-4 text-lg font-medium">
            {t("adminDashboard")}
          </p>
        </div>
      </div>

      {/* Right panel - form (on mobile: below logo) */}
      <div className="order-last flex w-full flex-1 flex-col items-center justify-center bg-[var(--surface)] px-8 py-12 md:order-none md:w-1/2 md:relative">
        <div className="absolute right-6 bottom-6 hidden md:block">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-sm">
          <h1 className="login-heading mb-2 text-2xl font-semibold">
            {t("signIn")}
          </h1>
          <p className="login-subtitle mb-8 text-sm">
            {t("signInHint")}
          </p>
          <LoginForm />
        </div>
      </div>

      {/* Mobile: logo and theme toggle above form */}
      <div className="login-left-panel order-first relative flex flex-col items-center gap-4 border-b border-[#2E2C28] px-8 py-8 md:order-none md:hidden">
        <div
          className="absolute inset-0 opacity-100"
          style={{
            background: "radial-gradient(ellipse at center, #2A2218 0%, #1A1714 70%)",
          }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <Image
            src={withBasePath("/avatar.png")}
            alt="Dairygold"
            width={200}
            height={75}
            className="object-contain rounded-[100px]"
            priority
          />
          <p className="login-panel-subtitle text-base font-medium">
            {t("adminDashboard")}
          </p>
          <ThemeToggle variant="onDark" />
        </div>
      </div>
    </div>
  );
}
