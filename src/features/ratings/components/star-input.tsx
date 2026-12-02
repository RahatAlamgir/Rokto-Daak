"use client";

import { Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  /** Id of the element that names this control. */
  labelledBy?: string;
}

/** Five big tap targets (48px). A radio group, so it also works with arrow keys. */
export function StarInput({ value, onChange, disabled, labelledBy }: StarInputProps) {
  const t = useTranslations("ratings");

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={t("starsLabel", { count: n })}
          disabled={disabled}
          onClick={() => onChange(n)}
          className="flex size-12 items-center justify-center rounded-md hover:bg-surface-muted disabled:opacity-60"
        >
          <Star className={cn("size-8", n <= value ? "fill-warning text-warning" : "text-border")} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
