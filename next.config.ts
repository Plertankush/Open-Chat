import type { NextConfig } from "next";

/**
 * Two ways to build:
 * - Normal (default): `pnpm dev` / `pnpm build`. Optional BASE_PATH=/app serves the app from a sub-path.
 * - GitHub Pages preview: GITHUB_PAGES=true pnpm build. Makes a static site in `out/` under /Open-Chat.
 *   The app runs fully in the browser, so no server is needed.
 */
const isPages = process.env.GITHUB_PAGES === "true";
const basePath = isPages ? "/Open-Chat" : (process.env.BASE_PATH ?? "");

const nextConfig: NextConfig = {
  ...(isPages
    ? { output: "export", trailingSlash: true }
    : {}),
  ...(basePath ? { basePath } : {}),
  ...(basePath && !isPages
    ? {
        redirects: async () => [
          {
            basePath: false,
            destination: basePath,
            permanent: false,
            source: "/",
          },
        ],
      }
    : {}),
  cacheComponents: !isPages,
  typescript: { ignoreBuildErrors: true },
  devIndicators: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: process.env.npm_package_version ?? "",
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_BUILD_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "",
  },
  experimental: isPages
    ? {}
    : {
        appNewScrollHandler: true,
        cachedNavigations: true,
        inlineCss: true,
        prefetchInlining: true,
        turbopackFileSystemCacheForDev: true,
      },
  images: {
    unoptimized: isPages,
  },
  logging: {
    fetches: {
      fullUrl: false,
    },
    incomingRequests: false,
  },
  poweredByHeader: false,
  reactCompiler: true,
};

export default nextConfig;
