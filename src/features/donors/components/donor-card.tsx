import { Megaphone, MapPin, Star } from "lucide-react";
import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { BloodGroup } from "@/lib/blood";
import { districtName } from "@/lib/data/bd-locations";
import { cn } from "@/lib/utils";
import type { DonorResult } from "../queries";

interface DonorCardProps {
  donor: DonorResult;
  /** The patient's blood group, used to label exact matches and prefill the request. */
  patientGroup: BloodGroup;
}

export function DonorCard({ donor, patientGroup }: DonorCardProps) {
  const t = useTranslations("donors");
  const format = useFormatter();
  const locale = useLocale() as "bn" | "en";

  const place = [donor.upazila, districtName(donor.district ?? "", locale)].filter(Boolean).join(", ");
  const exact = donor.blood_group === patientGroup;

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <UserAvatar name={donor.full_name} path={donor.avatar_path} version={donor.updated_at} size={40} available />
        <div className="flex min-w-0 flex-1 flex-col">
          <Link href={`/donors/${donor.id}`} className="truncate text-base font-semibold hover:underline">
            {donor.full_name}
          </Link>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{place}</span>
          </span>
        </div>
        {donor.blood_group ? <BloodGroupBadge group={donor.blood_group} size="S" className="h-10 text-lg" /> : null}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
            exact ? "bg-success-soft text-success-soft-foreground" : "bg-info-soft text-info-soft-foreground",
          )}
        >
          {exact ? t("exact") : t("compatible")}
        </span>
        {donor.rating_count > 0 ? (
          <span className="flex items-center gap-1">
            <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
            {format.number(Number(donor.rating_avg), { maximumFractionDigits: 1 })} ({format.number(donor.rating_count)})
          </span>
        ) : (
          <span>{t("newDonor")}</span>
        )}
        <span>{t("donations", { count: donor.donation_count })}</span>
        <span>
          {donor.last_donated_at
            ? t("lastDonated", { when: format.relativeTime(new Date(donor.last_donated_at)) })
            : t("neverDonated")}
        </span>
      </div>

      <Link
        href={`/requests/new?donor=${donor.id}&group=${encodeURIComponent(patientGroup)}`}
        className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary text-base font-bold text-primary-foreground hover:bg-primary-hover"
      >
        <Megaphone className="size-5" aria-hidden="true" />
        {t("sendRequest")}
      </Link>
    </article>
  );
}
