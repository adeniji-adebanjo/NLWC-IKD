/**
 * The visitor's IP address, as reported by the hosting platform.
 *
 * Never trust the LEFT-most x-forwarded-for entry: the browser can send its
 * own x-forwarded-for header and the proxy only appends to it, so the first
 * entry is whatever the client chose. That made every rate limit bypassable
 * by sending a different made-up IP with each request.
 *
 * The live site moves between Netlify and Vercel, so both are supported. A
 * platform's own header can only be trusted on that platform: elsewhere it
 * passes through untouched, with whatever value the client gave it.
 *
 * In order of trust:
 *  - x-nf-client-connection-ip, except on Vercel: set by Netlify's edge,
 *    which overwrites any value the client sent.
 *  - the RIGHT-most x-forwarded-for entry: appended by the last proxy.
 *  - x-real-ip (local dev / other hosts).
 */
export function getClientIp(request: Pick<Request, "headers">): string | null {
  if (!isOnVercel(request)) {
    const netlify = request.headers.get("x-nf-client-connection-ip")?.trim();
    if (netlify) return netlify;
  }
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (hops.length) return hops[hops.length - 1];
  }
  return request.headers.get("x-real-ip")?.trim() || null;
}

/**
 * Vercel's edge adds x-vercel-id to every request; VERCEL is its system
 * variable. Faking the header on Netlify gains nothing: the right-most
 * x-forwarded-for entry used instead is also set by the platform.
 */
function isOnVercel(request: Pick<Request, "headers">): boolean {
  return process.env.VERCEL === "1" || request.headers.has("x-vercel-id");
}
