import type { NextConfig } from "next";

const isProductionBuild = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // Static export build output in `out/`.
  output: "export",
  reactStrictMode: true,
  images: { unoptimized: true },
  basePath: isProductionBuild ? "/dairygold" : "",
  assetPrefix: isProductionBuild ? "/dairygold" : "",
};

export default nextConfig;
