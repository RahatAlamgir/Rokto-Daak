"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type NotificationResult = { ok: true } | { ok: false };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Marks one notification as read (only my own rows are visible to the update). */
export async function markRead(id: string): Promise<NotificationResult> {
  if (!UUID.test(id)) return { ok: false };

  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .is("read_at", null);
  if (error) return { ok: false };

  // The unread badge lives in the layout, so refresh it too.
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markAllRead(): Promise<NotificationResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .is("read_at", null);
  if (error) return { ok: false };

  revalidatePath("/", "layout");
  return { ok: true };
}
