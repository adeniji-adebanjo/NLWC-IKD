import { WP_URL } from "@/lib/wpConfig";
import { retryDelayMs } from "@/utils/retryDelay";
import { WPPost } from "@/lib/wordpress/types";

/**
 * WordPress REST API Client
 * Fetches content from the NLWC Ikorodu WordPress backend
 */

export const WP_API_BASE = `${WP_URL}/wp-json/wp/v2`;

export interface FetchPostsOptions {
  categories?: number[];
  perPage?: number;
  page?: number;
  search?: string;
  orderBy?: "date" | "title" | "id" | "modified";
  order?: "asc" | "desc";
  embed?: boolean;
  before?: string; // ISO date string — posts published before this date
  after?: string; // ISO date string — posts published after this date
  exclude?: number[]; // Post IDs to exclude
  noStore?: boolean; // Bypass Data Cache (admin reads) so edits show immediately
  status?: string; // Comma list, e.g. "publish,future,draft" (needs authHeader)
  authHeader?: string; // WP Basic-auth header to read non-published posts
  revalidate?: number; // Data Cache window (seconds); defaults to 300
}

/**
 * Fetch posts from WordPress with optional filtering
 */
export async function fetchWPPosts(
  options: FetchPostsOptions = {},
): Promise<{ posts: WPPost[]; totalPages: number; total: number }> {
  const {
    categories,
    perPage = 10,
    page = 1,
    search,
    orderBy = "date",
    order = "desc",
    embed = true,
    noStore = false,
    status,
    authHeader,
    revalidate,
  } = options;

  const params = new URLSearchParams({
    per_page: perPage.toString(),
    page: page.toString(),
    orderby: orderBy,
    order,
  });

  if (categories && categories.length > 0) {
    params.append("categories", categories.join(","));
  }

  // Non-published statuses (draft/future/pending) require authentication.
  if (status) {
    status
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((s) => params.append("status[]", s));
  }

  if (search) {
    params.append("search", search);
  }

  if (options.before) {
    params.append("before", options.before);
  }

  if (options.after) {
    params.append("after", options.after);
  }

  if (options.exclude && options.exclude.length > 0) {
    params.append("exclude", options.exclude.join(","));
  }

  if (embed) {
    params.append("_embed", "true");
  }

  let response: Response | null = null;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < WP_ATTEMPTS; attempt++) {
    if (attempt > 0) {
      await new Promise((r) =>
        setTimeout(
          r,
          retryDelayMs(attempt, response?.headers.get("retry-after") ?? null),
        ),
      );
    }

    // Admin reads pass noStore so saved edits show immediately; public reads
    // keep the 5-minute Data Cache.
    const fetchInit: RequestInit = noStore
      ? { cache: "no-store" }
      : { next: { revalidate: revalidate ?? 300 } };
    if (authHeader) fetchInit.headers = { Authorization: authHeader };

    response = await fetch(
      `${WP_API_BASE}/posts?${params.toString()}`,
      fetchInit,
    );

    if (response.ok) break;
    if (response.status === 429) {
      lastError = new Error(`Rate limited (attempt ${attempt + 1})`);
      continue;
    }
    // Include WordPress's own status and message (e.g. {"code":
    // "rest_forbidden"} or a security plugin's block page) so failures can be
    // diagnosed from the logs / admin error instead of a bare statusText.
    const detail = (await response.text().catch(() => ""))
      .replace(/\s+/g, " ")
      .slice(0, 200);
    throw new Error(
      `WordPress returned ${response.status} ${response.statusText}${detail ? `: ${detail}` : ""}`,
    );
  }

  if (!response || !response.ok) {
    throw lastError || new Error("Failed to fetch posts after retries");
  }

  const posts: WPPost[] = await response.json();
  const totalPages = parseInt(response.headers.get("X-WP-TotalPages") || "1");
  const total = parseInt(response.headers.get("X-WP-Total") || "0");

  return { posts, totalPages, total };
}

export const WP_ATTEMPTS = 4;

/**
 * Fetch a single post by ID or slug
 */
export async function fetchWPPost(
  idOrSlug: number | string,
  embed = true,
): Promise<WPPost | null> {
  const isId = typeof idOrSlug === "number";
  const endpoint = isId
    ? `${WP_API_BASE}/posts/${idOrSlug}`
    : `${WP_API_BASE}/posts?slug=${idOrSlug}`;

  const params = embed ? "?_embed=true" : "";
  const url = isId ? `${endpoint}${params}` : `${endpoint}&_embed=true`;

  let response: Response | null = null;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < WP_ATTEMPTS; attempt++) {
    if (attempt > 0) {
      await new Promise((r) =>
        setTimeout(
          r,
          retryDelayMs(attempt, response?.headers.get("retry-after") ?? null),
        ),
      );
    }

    response = await fetch(url, {
      next: {
        revalidate: 300,
      },
    });

    if (response.ok) break;
    if (response.status === 404 || response.status === 403) return null;
    if (response.status === 429) {
      lastError = new Error(`Rate limited (attempt ${attempt + 1})`);
      continue;
    }
    throw new Error(`Failed to fetch post: ${response.statusText}`);
  }

  if (!response || !response.ok) {
    throw lastError || new Error("Failed to fetch post after retries");
  }

  const data = await response.json();
  return isId ? data : data[0] || null;
}

// WordPress Custom Post Type endpoints
export const WP_CUSTOM_POST_TYPES = {
  MESSAGE_TRANSCRIPTS: "message-transcripts",
  SUNDAY_SCHOOL_MANUAL: "sunday-school-manual",
} as const;

export interface FetchCustomPostTypeOptions {
  perPage?: number;
  page?: number;
  search?: string;
  orderBy?: "date" | "title" | "id" | "modified";
  order?: "asc" | "desc";
  embed?: boolean;
}

/**
 * Fetch from a custom post type endpoint
 */
export async function fetchCustomPostType(
  postType: string,
  options: FetchCustomPostTypeOptions = {},
): Promise<{ posts: WPPost[]; totalPages: number; total: number }> {
  const {
    perPage = 10,
    page = 1,
    search,
    orderBy = "date",
    order = "desc",
    embed = true,
  } = options;

  const params = new URLSearchParams({
    per_page: perPage.toString(),
    page: page.toString(),
    orderby: orderBy,
    order,
  });

  if (search) {
    params.append("search", search);
  }

  if (embed) {
    params.append("_embed", "true");
  }

  const response = await fetch(
    `${WP_API_BASE}/${postType}?${params.toString()}`,
    {
      next: {
        revalidate: 300,
      },
    },
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch ${postType}: ${response.statusText}`);
  }

  const posts: WPPost[] = await response.json();
  const totalPages = parseInt(response.headers.get("X-WP-TotalPages") || "1");
  const total = parseInt(response.headers.get("X-WP-Total") || "0");

  return { posts, totalPages, total };
}

/**
 * Fetch a single item from a custom post type by slug
 */
export async function fetchCustomPostTypeBySlug(
  postType: string,
  slug: string,
  embed = true,
): Promise<WPPost | null> {
  const params = new URLSearchParams({ slug });
  if (embed) {
    params.append("_embed", "true");
  }

  const response = await fetch(
    `${WP_API_BASE}/${postType}?${params.toString()}`,
    {
      next: {
        revalidate: 300,
      },
    },
  );

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Failed to fetch ${postType}: ${response.statusText}`);
  }

  const data = await response.json();
  return data[0] || null;
}
