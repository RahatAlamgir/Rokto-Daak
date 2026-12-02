import Image from "next/image";
import { avatarUrl } from "@/lib/avatar";
import { cn } from "@/lib/utils";

const SIZES = {
  24: "size-6 text-[10px]",
  32: "size-8 text-xs",
  40: "size-10 text-sm",
  64: "size-16 text-xl",
  96: "size-24 text-3xl",
} as const;

export type AvatarSize = keyof typeof SIZES;

interface UserAvatarProps {
  name: string;
  path?: string | null;
  /** Usually profiles.updated_at, so a new photo replaces the cached one. */
  version?: string | number;
  size?: AvatarSize;
  available?: boolean;
  className?: string;
}

/** Photo, or initials on a tinted background when there is none. */
export function UserAvatar({ name, path, version, size = 40, available, className }: UserAvatarProps) {
  const src = avatarUrl(path, version);
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <span
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-full bg-primary-soft font-bold text-badge-foreground",
          SIZES[size],
        )}
      >
        {src ? (
          // Already a 400×400 WebP, so skip the image optimizer.
          <Image src={src} alt="" width={size * 2} height={size * 2} unoptimized className="size-full object-cover" />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </span>
      {available ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-surface bg-success"
        />
      ) : null}
    </span>
  );
}
