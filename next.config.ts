import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server mode decployment (Vercel / Render / Railway / Netlify).
  // GitHub Pages (`output: "export"` + basePath/assetPrefix) was removed
  // because it cannot run the API routes, server-side rendering, or the
  // Prisma/PostgreSQL backend that this app depends on.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;