import { preload } from "swr";
import { ARTIFACTS_KEY, HISTORY_KEY } from "@/hooks/use-artifacts";
import { CLUSTERS_URL } from "@/hooks/use-clusters";
import { LIBRARY_URL } from "@/hooks/use-library";
import { fetcher } from "@/lib/api/client";

/** Pages opened from the sidebar. Their code is fetched ahead, so they open without a wait. */
export const WARM_ROUTES = [
  "/clusters",
  "/skills",
  "/artifacts",
  "/library",
  "/search",
  "/projects",
  "/settings",
] as const;

/** Lists the workspace pages show first. Loaded into the SWR cache, so a page has its data on the first paint. */
const WARM_DATA_KEYS = [CLUSTERS_URL, ARTIFACTS_KEY, LIBRARY_URL, HISTORY_KEY];

/** Starts loading the workspace lists in the background. */
export function warmUpData(): void {
  for (const key of WARM_DATA_KEYS) {
    preload(key, fetcher);
  }
}
