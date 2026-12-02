"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { ToggleSwitch } from "@/components/shared/toggle-switch";
import { BLOOD_GROUPS, displayBloodGroup, type BloodGroup } from "@/lib/blood";
import { DISTRICTS } from "@/lib/data/bd-locations";
import { cn } from "@/lib/utils";

interface RequestFiltersProps {
  group: BloodGroup | null;
  district: string;
  canDonate: boolean;
  /** Only members with a blood group can use "requests I can donate to". */
  canUseDonateFilter: boolean;
}

const CHIP = "flex h-11 shrink-0 items-center justify-center rounded-sm border-[1.5px] px-3.5 text-[15px] transition-colors";

/** Filters live in the URL, so a filtered feed can be shared and the back button works. */
export function RequestFilters({ group, district, canDonate, canUseDonateFilter }: RequestFiltersProps) {
  const t = useTranslations("requests");
  const tl = useTranslations("location");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();

  function update(next: { group?: BloodGroup | null; district?: string; canDonate?: boolean }) {
    const g = next.group !== undefined ? next.group : group;
    const d = next.district !== undefined ? next.district : district;
    const c = next.canDonate !== undefined ? next.canDonate : canDonate;

    const params = new URLSearchParams();
    if (g && !c) params.set("group", g);
    if (d) params.set("district", d);
    if (c) params.set("can", "1");
    const qs = params.toString();
    startTransition(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }

  return (
    <div className={cn("flex flex-col gap-3", pending && "opacity-70")} aria-busy={pending}>
      <div role="group" aria-label={t("filterGroup")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button
          type="button"
          aria-pressed={!group && !canDonate}
          onClick={() => update({ group: null, canDonate: false })}
          className={cn(CHIP, !group && !canDonate ? "border-primary bg-primary font-bold text-primary-foreground" : "border-input bg-surface font-semibold")}
        >
          {t("allGroups")}
        </button>
        {BLOOD_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g && !canDonate}
            onClick={() => update({ group: g, canDonate: false })}
            className={cn(CHIP, "min-w-13 tabular-nums", group === g && !canDonate ? "border-primary bg-primary font-bold text-primary-foreground" : "border-input bg-surface font-semibold")}
          >
            {displayBloodGroup(g)}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <select
          aria-label={tl("district")}
          value={district}
          onChange={(e) => update({ district: e.target.value })}
          className="h-12 rounded-sm border border-input bg-surface px-3 text-base sm:w-64"
        >
          <option value="">{t("allDistricts")}</option>
          {DISTRICTS.map((d) => (
            <option key={d.key} value={d.key}>
              {locale === "bn" ? d.bn : d.key}
            </option>
          ))}
        </select>

        {canUseDonateFilter ? (
          <div className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface px-3 py-2 sm:ml-auto">
            <label htmlFor="can-donate" className="text-[15px] font-semibold">
              {t("canDonate")}
            </label>
            <ToggleSwitch id="can-donate" label={t("canDonate")} checked={canDonate} onCheckedChange={(v) => update({ canDonate: v })} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
