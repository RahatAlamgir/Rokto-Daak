import { displayBloodGroup, type BloodGroup } from "@/lib/blood";
import { cn } from "@/lib/utils";

const SIZES = {
  S: "min-w-9 rounded-sm px-2 py-0.5 text-[15px]",
  M: "size-[60px] rounded-[14px] text-[22px]",
  L: "size-14 rounded-xl text-[28px] md:size-24 md:text-5xl",
} as const;

interface BloodGroupBadgeProps {
  group: BloodGroup;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Same color for every group on purpose: different colors would look like a ranking. */
export function BloodGroupBadge({ group, size = "M", className }: BloodGroupBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-primary-soft font-bold tabular-nums text-badge-foreground",
        SIZES[size],
        className,
      )}
    >
      <span className="sr-only">{group.replace("-", " negative").replace("+", " positive")}</span>
      <span aria-hidden="true">{displayBloodGroup(group)}</span>
    </span>
  );
}
