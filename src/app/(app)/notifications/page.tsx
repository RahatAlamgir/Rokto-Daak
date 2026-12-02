import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { getNotifications, type NotificationRow } from "@/features/notifications/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notifications");
  return { title: t("title") };
}

/** Calendar day in Bangladesh time, e.g. "2026-12-02". */
const dayInDhaka = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);

export default async function NotificationsPage() {
  const t = await getTranslations("notifications");
  const notifications = await getNotifications(50);

  const today = dayInDhaka(new Date());
  const groups: { key: "today" | "earlier"; items: NotificationRow[] }[] = [
    { key: "today", items: notifications.filter((n) => dayInDhaka(new Date(n.created_at)) === today) },
    { key: "earlier", items: notifications.filter((n) => dayInDhaka(new Date(n.created_at)) !== today) },
  ];
  const hasUnread = notifications.some((n) => n.read_at === null);

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("title")}</h1>
        {hasUnread ? <MarkAllReadButton /> : null}
      </header>

      {notifications.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <section key={g.key} aria-labelledby={`group-${g.key}`} className="flex flex-col gap-2">
              <h2 id={`group-${g.key}`} className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                <Bell className="size-4" aria-hidden="true" />
                {t(g.key)}
              </h2>
              <ul className="flex flex-col gap-2">
                {g.items.map((n) => (
                  <li key={n.id}>
                    <NotificationItem notification={n} />
                  </li>
                ))}
              </ul>
            </section>
          ))
      )}
    </div>
  );
}
