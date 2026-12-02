"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { avatarPathFor } from "@/lib/avatar";
import { normalizePhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { ONBOARDED_COOKIE } from "@/lib/supabase/onboarded";
import { profileSchema, type ProfileValues } from "./schemas";

export type ProfileResult = { ok: true } | { ok: false; error: "invalidInput" | "notLoggedIn" | "generic" };

/**
 * Saves the profile. With `finishOnboarding` it also marks the user as onboarded.
 * The phone and date of birth go to the private table.
 */
export async function saveProfile(values: ProfileValues, finishOnboarding = false): Promise<ProfileResult> {
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };
  const v = parsed.data;
  const phone = normalizePhone(v.phone);
  if (!phone) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: v.fullName,
      blood_group: v.bloodGroup,
      gender: v.gender,
      district: v.district,
      upazila: v.upazila || null,
      bio: v.bio || null,
      is_available: v.isAvailable,
      last_donated_at: v.lastDonatedAt || null,
      ...(finishOnboarding ? { is_onboarded: true } : {}),
    })
    .eq("id", auth.user.id);
  if (profileError) return { ok: false, error: "generic" };

  const { error: privateError } = await supabase
    .from("profile_private")
    .update({ phone, date_of_birth: v.dateOfBirth || null })
    .eq("id", auth.user.id);
  if (privateError) return { ok: false, error: "generic" };

  if (finishOnboarding) {
    const store = await cookies();
    store.set(ONBOARDED_COOKIE, auth.user.id, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  revalidatePath("/", "layout");
  return { ok: true };
}

/** Saves (or clears) the avatar path after the browser uploaded the file to Storage. */
export async function saveAvatar(path: string | null): Promise<ProfileResult> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  // Only the user's own avatar path is allowed.
  if (path !== null && path !== avatarPathFor(auth.user.id)) return { ok: false, error: "invalidInput" };

  const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", auth.user.id);
  if (error) return { ok: false, error: "generic" };

  revalidatePath("/", "layout");
  return { ok: true };
}

/** The big availability switch on the dashboard. */
export async function setAvailability(isAvailable: boolean): Promise<ProfileResult> {
  if (typeof isAvailable !== "boolean") return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  const { error } = await supabase.from("profiles").update({ is_available: isAvailable }).eq("id", auth.user.id);
  if (error) return { ok: false, error: "generic" };

  revalidatePath("/dashboard");
  return { ok: true };
}
