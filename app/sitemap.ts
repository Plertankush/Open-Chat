import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://planwise-delta.vercel.app";
const PATHS = ["/", "/login", "/register", "/skills", "/artifacts", "/clusters", "/library"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ priority: path === "/" ? 1 : 0.6, url: `${SITE_URL}${path}` }));
}
