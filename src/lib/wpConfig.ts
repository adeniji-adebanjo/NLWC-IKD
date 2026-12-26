/** Where WordPress lives, and the site's login for its REST API. */

export const WP_URL =
  process.env.NEXT_PUBLIC_WORDPRESS_URL || "https://ikdadmin.nlwc.church";

/**
 * Basic-auth header from the WordPress application password, or undefined
 * when WP_APPLICATION_PASSWORD isn't set. Server only: the password is never
 * available in the browser.
 */
export function wpAuthHeader(): string | undefined {
  const user = process.env.WP_APPLICATION_USER || "admin";
  const password = process.env.WP_APPLICATION_PASSWORD;
  if (!password) return undefined;
  return `Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`;
}
