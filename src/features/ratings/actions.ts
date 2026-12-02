"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { ratingSchema, type RatingInput } from "./schemas";

export type RatingErrorKey =
  | "notLoggedIn"
  | "invalidInput"
  | "starsRequired"
  | "commentLong"
  | "notDonatedYet"
  | "alreadyRated"
  | "notAllowed"
  | "requestNotFound"
  | "generic";

export type RatingResult = { ok: true } | { ok: false; error: RatingErrorKey };

const CODES: Record<string, RatingErrorKey> = {
  not_authenticated: "notLoggedIn",
  not_found: "requestNotFound",
  not_donated_yet: "notDonatedYet",
  already_rated: "alreadyRated",
  not_participant: "notAllowed",
};

/** Rate the other person after a donation. The database checks who may rate whom, and only once. */
export async function submitRating(input: RatingInput): Promise<RatingResult> {
  const parsed = ratingSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message;
    return { ok: false, error: message === "starsRequired" || message === "commentLong" ? message : "invalidInput" };
  }
  const { responseId, stars, comment } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.rpc("rate_participant", {
    p_response_id: responseId,
    p_stars: stars,
    p_comment: comment || undefined,
  });
  if (error) return { ok: false, error: CODES[error.message] ?? "generic" };

  revalidatePath("/", "layout");
  return { ok: true };
}
