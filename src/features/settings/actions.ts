"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { resetPasswordSchema, type ResetPasswordValues } from "@/features/auth/schemas";
import { ONBOARDED_COOKIE } from "@/lib/supabase/onboarded";
import { createClient } from "@/lib/supabase/server";

export type SettingsResult =
  | { ok: true }
  | { ok: false; error: "invalidInput" | "notLoggedIn" | "samePassword" | "generic" };

/** Changes the password of the logged-in user. Unlike the reset flow it stays on the page. */
export async function changePassword(values: ResetPasswordValues): Promise<SettingsResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "notLoggedIn" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: /different|same/i.test(error.message) ? "samePassword" : "generic" };
  return { ok: true };
}

/**
 * Delete my account (v1).
 *
 * Removing the row from `auth.users` needs the service-role key, which must never run from
 * the browser app. So for now this clears everything personal, hides the profile, signs out,
 * and the account itself is removed later by an admin.
 * TODO (admin phase): delete the `auth.users` row from a trusted server job.
 */
export async function deleteAccount(confirmation: string): Promise<SettingsResult> {
  if (confirmation.trim() !== "DELETE") return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "notLoggedIn" };
  const uid = data.user.id;

  // The avatar file (best effort: the profile is cleared even if this fails).
  await supabase.storage.from("avatars").remove([`${uid}/avatar.webp`]);

  // Close my open requests so nobody keeps answering them.
  await supabase.from("blood_requests").update({ status: "cancelled" }).eq("requester_id", uid).eq("status", "open");

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: "Deleted user",
      bio: null,
      avatar_path: null,
      upazila: null,
      is_available: false,
      is_onboarded: false,
    })
    .eq("id", uid);
  if (error) return { ok: false, error: "generic" };

  await supabase.from("profile_private").update({ phone: null, date_of_birth: null }).eq("id", uid);

  await supabase.auth.signOut();
  (await cookies()).delete(ONBOARDED_COOKIE);
  redirect("/");
}
