"use client";

import { CheckCircle2, Clock } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { ToggleSwitch } from "@/components/shared/toggle-switch";
import { setAvailability } from "@/features/profile/actions";

interface AvailabilityCardProps {
  isAvailable: boolean;
  /** ISO date when the donor may give blood again, or null when eligible now. */
  eligibleFrom: string | null;
  /** Donors need a blood group before they can be found. */
  hasBloodGroup: boolean;
}

export function AvailabilityCard({ isAvailable, eligibleFrom, hasBloodGroup }: AvailabilityCardProps) {
  const t = useTranslations("dashboard");
  const te = useTranslations("errors");
  const format = useFormatter();
  const [available, setOptimistic] = useOptimistic(isAvailable);
  const [, startTransition] = useTransition();

  function toggle(next: boolean) {
    startTransition(async () => {
      setOptimistic(next);
      const result = await setAvailability(next);
      if (!result.ok) toast.error(te("generic"));
    });
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-bold">{available ? t("availableTitle") : t("pausedTitle")}</h2>
          <p className="text-sm text-muted-foreground">{available ? t("availableHint") : t("pausedHint")}</p>
        </div>
        <ToggleSwitch label={t("availableTitle")} checked={available} onCheckedChange={toggle} />
      </div>

      {!hasBloodGroup ? (
        <p className="rounded-md bg-warning-soft p-3 text-[15px] font-semibold text-warning-soft-foreground">
          {t("noBloodGroup")}
        </p>
      ) : eligibleFrom ? (
        <p className="flex items-center gap-2 rounded-md bg-warning-soft p-3 text-[15px] font-semibold text-warning-soft-foreground">
          <Clock className="size-5 shrink-0" aria-hidden="true" />
          {t("eligibleAgain", { date: format.dateTime(new Date(eligibleFrom), { day: "numeric", month: "long" }) })}
        </p>
      ) : (
        <p className="flex items-center gap-2 rounded-md bg-success-soft p-3 text-[15px] font-semibold text-success-soft-foreground">
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          {t("eligibleNow")}
        </p>
      )}
    </section>
  );
}
