import { Clock, MapPin, Send, Star } from "lucide-react";
import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { UrgencyChip } from "@/components/shared/urgency-chip";
import { UserAvatar } from "@/components/shared/user-avatar";
import { districtName } from "@/lib/data/bd-locations";
import { cn } from "@/lib/utils";
import type { RequestCardData } from "../queries";

/** The main list item. Works in both server and client components. */
export function RequestCard({ request, currentUserId }: { request: RequestCardData; currentUserId?: string | null }) {
  const t = useTranslations("requests");
  const format = useFormatter();
  const locale = useLocale() as "bn" | "en";

  const place = [request.upazila, districtName(request.district, locale)].filter(Boolean).join(", ");
  const left = Math.max(request.units_needed - request.units_fulfilled, 0);
  const requester = request.requester;
  const forMe = Boolean(currentUserId) && request.target_donor_id === currentUserId;

  return (
    <Link
      href={`/requests/${request.id}`}
      className={cn(
        "flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-sm transition-colors",
        forMe ? "border-2 border-primary" : "border border-border hover:border-input",
      )}
    >
      {request.target ? (
        <p className={cn("flex items-center gap-1.5 text-[13px] font-bold", forMe ? "text-primary" : "text-muted-foreground")}>
          <Send className="size-4" aria-hidden="true" />
          {forMe ? t("sentToYou") : t("sentTo", { name: request.target.full_name })}
        </p>
      ) : null}
      <div className="flex gap-3.5">
        <BloodGroupBadge group={request.blood_group} size="M" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-base font-semibold leading-6">{request.hospital_name}</h2>
            <UrgencyChip urgency={request.urgency} />
          </div>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {place}
          </p>
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            {t("neededBy", { when: format.relativeTime(new Date(request.needed_by)) })}
          </p>
        </div>
      </div>

      <p className="text-sm font-semibold">
        {t("bags", { count: left })}
        <span className="font-normal text-muted-foreground">
          {" · "}
          {request.accepted_count > 0 ? t("accepted", { count: request.accepted_count }) : t("noneAccepted")}
        </span>
      </p>

      {requester ? (
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-sm text-muted-foreground">
          <span className="flex min-w-0 items-center gap-2">
            <UserAvatar name={requester.full_name} path={requester.avatar_path} version={requester.updated_at} size={32} />
            <span className="truncate">{requester.full_name}</span>
          </span>
          {requester.rating_count > 0 ? (
            <span className="flex shrink-0 items-center gap-1">
              <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
              {format.number(Number(requester.rating_avg), { maximumFractionDigits: 1 })}
            </span>
          ) : null}
        </div>
      ) : null}
    </Link>
  );
}
