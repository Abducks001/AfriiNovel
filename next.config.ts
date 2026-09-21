import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server mode decployment (Vercel / Render / Railway / Netlify).
  // GitHub Pages (`output: "export"` + basePath/assetPrefix) was removed
  // because it cannot run the API routes, server-side rendering, or the
  // Prisma/PostgreSQL backend that this app depends on.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "https://placeholder.supabase.co").hostname, pathname: "/storage/v1/object/public/**" },
    ],
  },
};

export default nextConfig;