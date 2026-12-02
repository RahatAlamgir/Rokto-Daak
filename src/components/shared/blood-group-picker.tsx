"use client";

import { BLOOD_GROUPS, displayBloodGroup, type BloodGroup } from "@/lib/blood";
import { cn } from "@/lib/utils";

interface BloodGroupPickerProps {
  value: BloodGroup | null;
  onChange: (group: BloodGroup) => void;
  label: string;
}

/** 4×2 grid of big tappable cards. The selected one is filled red. */
export function BloodGroupPicker({ value, onChange, label }: BloodGroupPickerProps) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2">
      {BLOOD_GROUPS.map((group) => {
        const selected = value === group;
        return (
          <button
            key={group}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(group)}
            className={cn(
              "flex h-[60px] items-center justify-center rounded-md border-2 text-xl font-bold tabular-nums transition-colors",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input bg-surface text-foreground hover:bg-surface-muted",
            )}
          >
            {displayBloodGroup(group)}
          </button>
        );
      })}
    </div>
  );
}
