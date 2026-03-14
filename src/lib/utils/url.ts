/**
 * Validate a redirect URL to prevent open-redirect attacks.
 *
 * Only allows relative paths that start with a single `/`.
 * Rejects absolute URLs, protocol-relative URLs (`//`), and paths
 * containing encoded CRLF characters.
 *
 * @param path     - The redirect path to validate
 * @param fallback - Fallback path if validation fails (default "/dashboard")
 * @returns A safe same-origin path
 */
export function safeRedirect(
  path: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!path) return fallback;

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("://") ||
    path.includes("%0d") ||
    path.includes("%0a") ||
    path.includes("%0D") ||
    path.includes("%0A") ||
    path.includes("\\")
  ) {
    return fallback;
  }

  return path;
}

/**
 * Truncate a URL to a readable summary.
 *
 * Tries to parse the URL, then returns `hostname + path` truncated to
 * `maxPathLength` characters. Falls back to raw string truncation for
 * unparseable input.
 *
 * @param url            - The full URL string
 * @param maxPathLength  - Max characters for the pathname portion (default 20)
 * @returns A human-friendly shortened URL string
 */
export function truncateUrl(url: string, maxPathLength = 20): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname;
    if (path.length > maxPathLength) {
      return parsed.hostname + path.slice(0, maxPathLength - 2) + "...";
    }
    return parsed.hostname + path;
  } catch {
    const maxTotal = maxPathLength + 10;
    return url.length > maxTotal ? url.slice(0, maxTotal - 2) + "..." : url;
  }
}
