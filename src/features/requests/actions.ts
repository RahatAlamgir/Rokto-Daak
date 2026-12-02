"use server";

import { revalidatePath } from "next/cache";
import { canDonateTo } from "@/lib/blood";
import { normalizePhone } from "@/lib/phone";
import { createClient } from "@/lib/supabase/server";
import { getMyProfile, getPublicProfile } from "@/features/profile/queries";
import { countMyOpenRequests, getFeedPage } from "./queries";
import { MAX_OPEN_REQUESTS, feedFilterSchema, requestSchema, type FeedFilters, type RequestInput } from "./schemas";

export type RequestErrorKey =
  | "invalidInput"
  | "notLoggedIn"
  | "tooManyOpen"
  | "notAllowed"
  | "targetInvalid"
  | "targetIncompatible"
  | "generic";
export type CreateResult = { ok: true; id: string } | { ok: false; error: RequestErrorKey };
export type ActionResult = { ok: true } | { ok: false; error: RequestErrorKey };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** `targetDonorId` makes it a direct request: only that donor is notified and can accept. */
export async function createRequest(values: RequestInput, targetDonorId?: string): Promise<CreateResult> {
  const parsed = requestSchema.safeParse(values);
  if (!parsed.success || !parsed.data.bloodGroup) return { ok: false, error: "invalidInput" };
  const v = parsed.data;
  const phone = normalizePhone(v.phone);
  const altPhone = v.altPhone ? normalizePhone(v.altPhone) : null;
  if (!phone) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  if ((await countMyOpenRequests(auth.user.id)) >= MAX_OPEN_REQUESTS) return { ok: false, error: "tooManyOpen" };

  if (targetDonorId) {
    if (!UUID.test(targetDonorId) || targetDonorId === auth.user.id) return { ok: false, error: "targetInvalid" };
    const target = await getPublicProfile(targetDonorId);
    if (!target?.is_onboarded) return { ok: false, error: "targetInvalid" };
    // A donor who can't give to this patient could never accept, so don't let it be sent.
    if (!target.blood_group || !canDonateTo(target.blood_group, v.bloodGroup)) {
      return { ok: false, error: "targetIncompatible" };
    }
  }

  const { data: created, error } = await supabase
    .from("blood_requests")
    .insert({
      requester_id: auth.user.id,
      target_donor_id: targetDonorId ?? null,
      patient_name: v.patientName,
      patient_condition: v.patientCondition || null,
      blood_group: v.bloodGroup,
      units_needed: v.unitsNeeded,
      urgency: v.urgency,
      needed_by: v.neededBy,
      hospital_name: v.hospitalName,
      hospital_address: v.hospitalAddress || null,
      district: v.district,
      upazila: v.upazila || null,
      note: v.note || null,
    })
    .select("id")
    .single();
  // The database enforces the same limit (two tabs could race past the check above).
  if (error?.message === "too_many_open_requests") return { ok: false, error: "tooManyOpen" };
  if (error || !created) return { ok: false, error: "generic" };

  const { error: contactError } = await supabase
    .from("request_contacts")
    .insert({ request_id: created.id, phone, alt_phone: altPhone });
  if (contactError) {
    // Users can't delete requests, so close the half-created one instead.
    await supabase.from("blood_requests").update({ status: "cancelled" }).eq("id", created.id);
    return { ok: false, error: "generic" };
  }

  revalidatePath("/requests");
  revalidatePath("/");
  return { ok: true, id: created.id };
}

export async function updateRequest(id: string, values: RequestInput): Promise<ActionResult> {
  if (!UUID.test(id)) return { ok: false, error: "invalidInput" };
  const parsed = requestSchema.safeParse(values);
  if (!parsed.success || !parsed.data.bloodGroup) return { ok: false, error: "invalidInput" };
  const v = parsed.data;
  const phone = normalizePhone(v.phone);
  const altPhone = v.altPhone ? normalizePhone(v.altPhone) : null;
  if (!phone) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  const { data: current } = await supabase
    .from("blood_requests")
    .select("requester_id, status, units_fulfilled")
    .eq("id", id)
    .maybeSingle();
  if (!current || current.requester_id !== auth.user.id || current.status !== "open") {
    return { ok: false, error: "notAllowed" };
  }
  // Units can't drop below what has already been donated.
  if (v.unitsNeeded < current.units_fulfilled) return { ok: false, error: "invalidInput" };

  // Blood group can't change once a request exists (donors may have accepted it).
  const { error } = await supabase
    .from("blood_requests")
    .update({
      patient_name: v.patientName,
      patient_condition: v.patientCondition || null,
      units_needed: v.unitsNeeded,
      urgency: v.urgency,
      needed_by: v.neededBy,
      hospital_name: v.hospitalName,
      hospital_address: v.hospitalAddress || null,
      district: v.district,
      upazila: v.upazila || null,
      note: v.note || null,
    })
    .eq("id", id);
  if (error) return { ok: false, error: "generic" };

  const { error: contactError } = await supabase
    .from("request_contacts")
    .update({ phone, alt_phone: altPhone })
    .eq("request_id", id);
  if (contactError) return { ok: false, error: "generic" };

  revalidatePath(`/requests/${id}`);
  revalidatePath("/requests");
  return { ok: true };
}

/** Owner closes the request: `cancelled` (no longer needed) or `fulfilled` (blood found). */
export async function closeRequest(id: string, status: "cancelled" | "fulfilled"): Promise<ActionResult> {
  if (!UUID.test(id) || (status !== "cancelled" && status !== "fulfilled")) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  const { data, error } = await supabase
    .from("blood_requests")
    .update({ status })
    .eq("id", id)
    .eq("requester_id", auth.user.id)
    .eq("status", "open")
    .select("id");
  if (error || !data?.length) return { ok: false, error: "notAllowed" };

  revalidatePath(`/requests/${id}`);
  revalidatePath("/requests");
  revalidatePath("/");
  return { ok: true };
}

/** "Load more" on the feed. */
export async function fetchFeedPage(filters: FeedFilters) {
  const parsed = feedFilterSchema.safeParse(filters);
  if (!parsed.success) return { items: [], hasMore: false };

  const me = parsed.data.canDonate ? await getMyProfile() : null;
  return getFeedPage(parsed.data, me?.profile.blood_group ?? null);
}
