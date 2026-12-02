import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  /** 0–5. Whole stars are filled. */
  value: number;
  className?: string;
  size?: "sm" | "md";
}

/** Read-only row of five stars. Put the readable text (aria-label) on the wrapper. */
export function RatingStars({ value, className, size = "sm" }: RatingStarsProps) {
  const rounded = Math.round(value);
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-hidden="true">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(size === "sm" ? "size-4" : "size-5", n <= rounded ? "fill-warning text-warning" : "text-border")}
        />
      ))}
    </span>
  );
}
