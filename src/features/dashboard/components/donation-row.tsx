import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { districtName } from "@/lib/data/bd-locations";
import { cn } from "@/lib/utils";
import type { MyDonation } from "@/features/responses/queries";

const TONE: Record<string, string> = {
  closed: "bg-surface-muted text-muted-foreground",
  accepted: "bg-info-soft text-info-soft-foreground",
  donated: "bg-success-soft text-success-soft-foreground",
  declined: "bg-surface-muted text-muted-foreground",
  no_show: "bg-warning-soft text-warning-soft-foreground",
  withdrawn: "bg-surface-muted text-muted-foreground",
};

/** One of my responses ("I'll donate") on the dashboard. */
export function DonationRow({ donation }: { donation: MyDonation }) {
  const t = useTranslations("dashboard");
  const format = useFormatter();
  const locale = useLocale() as "bn" | "en";
  const request = donation.request;
  if (!request) return null;
  // Accepted, but the request closed in the meantime.
  const statusKey = donation.status === "accepted" && request.status !== "open" ? "closed" : donation.status;

  return (
    <Link
      href={`/requests/${request.id}`}
      className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3.5 hover:border-input"
    >
      <BloodGroupBadge group={request.blood_group} size="S" className="size-12 text-lg" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold">{request.hospital_name}</span>
        <span className="text-sm text-muted-foreground">
          {districtName(request.district, locale)} · {format.dateTime(new Date(request.needed_by), { day: "numeric", month: "short" })}
        </span>
      </span>
      <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold", TONE[statusKey])}>
        {t(`donationStatus.${statusKey}`)}
      </span>
    </Link>
  );
}
