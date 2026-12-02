import { createClient } from "@/lib/supabase/server";
import { NOTIFICATION_SELECT } from "./select";

/** Newest first. RLS makes sure only my own notifications come back. */
export async function getNotifications(limit = 50) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .select(NOTIFICATION_SELECT)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getUnreadCount() {
  const supabase = await createClient();
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);
  return count ?? 0;
}

export type NotificationRow = Awaited<ReturnType<typeof getNotifications>>[number];
