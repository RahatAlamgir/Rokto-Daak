/** Public URL of an avatar. `version` (e.g. profiles.updated_at) busts the cache after a change. */
export function avatarUrl(path: string | null | undefined, version?: string | number): string | null {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const v = version ? `?v=${encodeURIComponent(String(version))}` : "";
  return `${base}/storage/v1/object/public/avatars/${path}${v}`;
}

export function avatarPathFor(userId: string): string {
  return `${userId}/avatar.webp`;
}
