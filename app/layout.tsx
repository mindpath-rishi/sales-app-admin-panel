import type { Metadata } from "next";
import { AppProviders } from "@/core/providers/AppProviders";
import { getBasePath } from "@/core/routing/basePath";
import "@/app/globals.css";

const iconHref = `${getBasePath()}/avatar.png`;

export const metadata: Metadata = {
  title: "Dairygold Dashboard",
  icons: {
    icon: iconHref,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
