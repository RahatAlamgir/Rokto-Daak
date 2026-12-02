"use client";

import {
  Ban,
  CheckCircle2,
  Droplet,
  HeartHandshake,
  Send,
  Star,
  UserMinus,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useTransition } from "react";
import { displayBloodGroup, isBloodGroup } from "@/lib/blood";
import { districtName } from "@/lib/data/bd-locations";
import { cn } from "@/lib/utils";
import { markRead } from "../actions";
import type { NotificationRow } from "../queries";

const ICONS: Record<string, LucideIcon> = {
  new_request_nearby: Droplet,
  direct_request: Send,
  request_accepted: HeartHandshake,
  response_withdrawn: UserMinus,
  response_declined: XCircle,
  marked_donated: CheckCircle2,
  request_fulfilled: CheckCircle2,
  request_cancelled: Ban,
  new_rating: Star,
};

/** Turns a notification into a sentence in the current language. Notifications store data, not text. */
export function useNotificationText() {
  const t = useTranslations("notifications");
  const locale = useLocale() as "bn" | "en";

  return (n: Pick<NotificationRow, "type" | "data" | "actor" | "request">): string => {
    const data = (n.data ?? {}) as Record<string, unknown>;
    const group = String(data.blood_group ?? n.request?.blood_group ?? "");
    return t(n.type, {
      actor: n.actor?.full_name ?? t("someone"),
      group: isBloodGroup(group) ? displayBloodGroup(group) : group,
      hospital: String(data.hospital ?? n.request?.hospital_name ?? ""),
      district: districtName(String(data.district ?? n.request?.district ?? ""), locale),
      stars: Number(data.stars ?? 0),
    });
  };
}

/** Where a notification leads: its request, or the dashboard (for ratings). */
export function notificationHref(n: Pick<NotificationRow, "request_id">): string {
  return n.request_id ? `/requests/${n.request_id}` : "/dashboard";
}

/** One row. Opening it marks it as read. */
export function NotificationItem({ notification: n, compact }: { notification: NotificationRow; compact?: boolean }) {
  const format = useFormatter();
  const tn = useTranslations("notifications");
  const text = useNotificationText();
  const [, startTransition] = useTransition();
  const Icon = ICONS[n.type] ?? Droplet;
  const unread = n.read_at === null;

  return (
    <Link
      href={notificationHref(n)}
      onClick={() => {
        if (unread) startTransition(() => void markRead(n.id));
      }}
      className={cn(
        "flex items-start gap-3 rounded-lg p-3.5 transition-colors hover:bg-surface-muted",
        !compact && "border border-border bg-surface",
        unread && !compact && "border-primary/40",
      )}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"
      >
        <Icon className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={cn("text-[15px] leading-6", unread ? "font-semibold" : "text-muted-foreground")}>{text(n)}</span>
        <span className="text-sm text-muted-foreground">{format.relativeTime(new Date(n.created_at))}</span>
      </span>
      {unread ? (
        <>
          <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-primary" />
          <span className="sr-only">{tn("unread")}</span>
        </>
      ) : null}
    </Link>
  );
}
