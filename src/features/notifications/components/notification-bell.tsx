"use client";

import { Bell } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useTransition } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { toast } from "sonner";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { createClient } from "@/lib/supabase/client";
import { markAllRead } from "../actions";
import type { NotificationRow } from "../queries";
import { NOTIFICATION_SELECT } from "../select";
import { NotificationItem, notificationHref, useNotificationText } from "./notification-item";

interface NotificationBellProps {
  userId: string;
  /** Unread count from the server. It refreshes whenever the page data is refreshed. */
  unread: number;
}

const PREVIEW_COUNT = 6;

function Badge({ count }: { count: number }) {
  const format = useFormatter();
  if (count <= 0) return null;
  return (
    <span
      aria-hidden="true"
      className="absolute right-1 top-1 flex min-w-[18px] items-center justify-center rounded-full border-2 border-surface bg-primary px-1 text-[11px] font-bold leading-4 text-primary-foreground"
    >
      {count > 9 ? `${format.number(9)}+` : format.number(count)}
    </span>
  );
}

/**
 * Bell in the top bar. Mobile: links to the page. Desktop: a dropdown preview.
 * Listens for new notifications live and shows a toast.
 */
export function NotificationBell({ userId, unread }: NotificationBellProps) {
  const t = useTranslations("notifications");
  const router = useRouter();
  const text = useNotificationText();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationRow[] | null>(null);
  const [pending, startTransition] = useTransition();

  const label = unread > 0 ? t("bellUnread", { count: unread }) : t("bell");

  // A new row arrived for me: show it, and refresh server data so the badge and page update.
  const onInsert = useEffectEvent(async (id: string) => {
    const supabase = createClient();
    const { data } = await supabase.from("notifications").select(NOTIFICATION_SELECT).eq("id", id).maybeSingle();
    if (data) {
      toast(text(data), {
        action: { label: t("view"), onClick: () => router.push(notificationHref(data)) },
      });
    }
    startTransition(() => router.refresh());
  });

  useEffect(() => {
    const supabase = createClient();
    let channel: RealtimeChannel | undefined;
    let cancelled = false;

    void supabase.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      // The browser client doesn't give the login token to Realtime by itself. Without it, row-level
      // security treats us as logged out and hides every notification, so nothing would ever arrive.
      if (data.session) supabase.realtime.setAuth(data.session.access_token);

      channel = supabase
        // Unique name: a quick unmount can't drop the next subscription.
        .channel(`notifications:${userId}:${crypto.randomUUID()}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
          (payload) => void onInsert((payload.new as { id: string }).id),
        )
        .subscribe((status, error) => {
          // After unmount (or React's dev double-mount) closing the socket reports an "error". Not a real one.
          if (cancelled) return;
          if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
            console.error("[notifications] realtime", status, error ?? "");
          }
        });
    });

    return () => {
      cancelled = true;
      if (channel) void supabase.removeChannel(channel);
    };
  }, [userId]);

  async function loadPreview(next: boolean) {
    setOpen(next);
    if (!next) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("notifications")
      .select(NOTIFICATION_SELECT)
      .order("created_at", { ascending: false })
      .limit(PREVIEW_COUNT);
    setItems(data ?? []);
  }

  return (
    <>
      {/* Phones: go straight to the page. */}
      <Link
        href="/notifications"
        aria-label={label}
        className="relative flex size-11 items-center justify-center rounded-md hover:bg-surface-muted md:hidden"
      >
        <Bell className="size-6" aria-hidden="true" />
        <Badge count={unread} />
      </Link>

      {/* Desktop: dropdown preview. */}
      <div className="hidden md:block">
        <Popover open={open} onOpenChange={loadPreview}>
          <PopoverTrigger
            aria-label={label}
            className="relative flex size-11 items-center justify-center rounded-md hover:bg-surface-muted"
          >
            <Bell className="size-6" aria-hidden="true" />
            <Badge count={unread} />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] p-2">
            <div className="flex items-center justify-between px-3 py-2">
              <h2 className="text-base font-semibold">{t("title")}</h2>
              {unread > 0 ? (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => startTransition(async () => {
                    await markAllRead();
                    setItems((current) => current?.map((n) => ({ ...n, read_at: n.read_at ?? new Date().toISOString() })) ?? null);
                  })}
                  className="text-sm font-semibold text-primary"
                >
                  {t("markAllRead")}
                </button>
              ) : null}
            </div>
            <div className="flex max-h-96 flex-col overflow-y-auto" onClick={() => setOpen(false)}>
              {items === null ? (
                <p className="p-4 text-center text-sm text-muted-foreground">{t("loading")}</p>
              ) : items.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">{t("empty")}</p>
              ) : (
                items.map((n) => <NotificationItem key={n.id} notification={n} compact />)
              )}
            </div>
            <Link
              href="/notifications"
              onClick={() => setOpen(false)}
              className="mt-1 flex h-11 items-center justify-center rounded-md text-[15px] font-semibold text-primary hover:bg-surface-muted"
            >
              {t("viewAll")}
            </Link>
          </PopoverContent>
        </Popover>
      </div>
    </>
  );
}
