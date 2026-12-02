import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/** The logged-in user's own profile plus private fields. `null` when logged out. */
export const getMyProfile = cache(async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const [profile, priv] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", auth.user.id).maybeSingle(),
    supabase.from("profile_private").select("phone, date_of_birth").eq("id", auth.user.id).maybeSingle(),
  ]);
  if (!profile.data) return null;

  return {
    userId: auth.user.id,
    email: auth.user.email ?? "",
    profile: profile.data,
    phone: priv.data?.phone ?? "",
    dateOfBirth: priv.data?.date_of_birth ?? "",
  };
});

/** Public profile: never includes the phone number or date of birth. */
export async function getPublicProfile(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select(
      "id, full_name, blood_group, district, upazila, avatar_path, bio, is_available, last_donated_at, donation_count, rating_avg, rating_count, created_at, updated_at, is_onboarded",
    )
    .eq("id", id)
    .maybeSingle();
  return data;
}

/** Id of the logged-in user, or null. Cheaper than loading the whole profile. */
export const getCurrentUserId = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return typeof data?.claims?.sub === "string" ? data.claims.sub : null;
});
