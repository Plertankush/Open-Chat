import { PlanwiseError, type ErrorCode } from "@/lib/errors";
import * as chatRoute from "./routes/chat";
import * as chatBranchRoute from "./routes/chat-branch";
import * as chatStreamRoute from "./routes/chat-stream";
import * as clusterRoute from "./routes/cluster";
import * as clustersRoute from "./routes/clusters";
import * as documentRoute from "./routes/document";
import * as documentsRoute from "./routes/documents";
import * as historyRoute from "./routes/history";
import * as libraryRoute from "./routes/library";
import * as messagesRoute from "./routes/messages";
import * as modelsRoute from "./routes/models";
import * as suggestionsRoute from "./routes/suggestions";

/**
 * In-browser API.
 *
 * While Planwise has no backend, requests to `/api/*` are answered right here by the handlers in
 * `./routes`. They keep the shape of Next.js route handlers (`GET`, `POST`, ...), so moving to a
 * real backend means pointing `apiFetch` at the network and deleting this file's router.
 */

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";
type RouteHandler = (request: Request) => Promise<Response> | Response;
type RouteModule = Partial<Record<HttpMethod, RouteHandler>>;

type Route = {
  pattern: RegExp;
  module: RouteModule;
};

/** Requests need an absolute URL; the host is never contacted. */
const LOCAL_ORIGIN = "http://planwise.local";
const API_PREFIX = "/api/";

const routes: Route[] = [
  { module: chatStreamRoute, pattern: /^\/api\/chat\/[^/]+\/stream$/ },
  { module: chatRoute, pattern: /^\/api\/chat$/ },
  { module: chatBranchRoute, pattern: /^\/api\/chat\/branch$/ },
  { module: clusterRoute, pattern: /^\/api\/cluster$/ },
  { module: clustersRoute, pattern: /^\/api\/clusters$/ },
  { module: historyRoute, pattern: /^\/api\/history$/ },
  { module: libraryRoute, pattern: /^\/api\/library$/ },
  { module: messagesRoute, pattern: /^\/api\/messages$/ },
  { module: documentRoute, pattern: /^\/api\/document$/ },
  { module: documentsRoute, pattern: /^\/api\/documents$/ },
  { module: suggestionsRoute, pattern: /^\/api\/suggestions$/ },
  { module: modelsRoute, pattern: /^\/api\/models$/ },
];

function toLocalRequest(input: RequestInfo | URL, init?: RequestInit): Request {
  if (input instanceof Request) {
    return new Request(input, init);
  }

  return new Request(new URL(String(input), LOCAL_ORIGIN), init);
}

/** Drops a deployment base path (for example `/demo`) so routes match on `/api/...` only. */
function getApiPath(url: URL): string | null {
  const start = url.pathname.indexOf(API_PREFIX);
  return start === -1 ? null : url.pathname.slice(start);
}

function notFound(): Response {
  return Response.json(
    { error: "This feature is not available yet." },
    { status: 404 }
  );
}

/** Drop-in replacement for `fetch` that serves `/api/*` from the browser. */
export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const request = toLocalRequest(input, init);
  const path = getApiPath(new URL(request.url));

  if (!path) {
    return notFound();
  }

  const route = routes.find((candidate) => candidate.pattern.test(path));
  const handler = route?.module[request.method as HttpMethod];

  if (!handler) {
    return notFound();
  }

  try {
    return await handler(request);
  } catch (error) {
    return new PlanwiseError(
      "bad_request:api",
      error instanceof Error ? error.message : undefined
    ).toResponse();
  }
}

/** JSON fetcher for SWR. Throws a `PlanwiseError` when the response is not ok. */
export async function fetcher(url: string) {
  const response = await apiFetch(url);

  if (!response.ok) {
    const { code, cause } = await response.json();
    throw new PlanwiseError(code as ErrorCode, cause);
  }

  return response.json();
}

/** `apiFetch` for the chat transport: failed responses become `PlanwiseError`s. */
export async function fetchWithErrorHandlers(
  input: RequestInfo | URL,
  init?: RequestInit
) {
  try {
    const response = await apiFetch(input, init);

    if (!response.ok) {
      const { code, cause } = await response.json();
      throw new PlanwiseError(code as ErrorCode, cause);
    }

    return response;
  } catch (error: unknown) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      throw new PlanwiseError("offline:chat");
    }

    throw error;
  }
}
