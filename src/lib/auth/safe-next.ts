/**
 * Only allow redirects to paths on this site. Blocks "//evil.com" and "https://evil.com".
 * Returns the fallback for anything else.
 */
export function safeNext(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}
