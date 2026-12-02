"use client";

import { cn } from "@/lib/utils";

interface ToggleSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  id?: string;
}

/** Big switch (56×32) that is easy to hit on a phone. */
export function ToggleSwitch({ checked, onCheckedChange, label, id }: ToggleSwitchProps) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative h-8 w-14 shrink-0 rounded-full transition-colors",
        checked ? "bg-success" : "bg-input",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "absolute top-1 size-6 rounded-full bg-surface shadow-sm transition-all",
          checked ? "left-7" : "left-1",
        )}
      />
    </button>
  );
}
