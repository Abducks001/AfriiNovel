import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/AfriiNovel",
  assetPrefix: "/AfriiNovel/",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;