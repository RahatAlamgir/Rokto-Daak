"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Keys under `errors` in messages/*.json. The database raises short codes. */
export type ResponseErrorKey =
  | "notLoggedIn"
  | "requestNotFound"
  | "requestNotOpen"
  | "cannotAcceptOwn"
  | "notTargetDonor"
  | "notCompatible"
  | "notEligibleYet"
  | "phoneRequired"
  | "alreadyResponded"
  | "notAllowed"
  | "invalidInput"
  | "generic";

export type ResponseResult = { ok: true } | { ok: false; error: ResponseErrorKey };

const CODES: Record<string, ResponseErrorKey> = {
  not_authenticated: "notLoggedIn",
  request_not_found: "requestNotFound",
  request_not_open: "requestNotOpen",
  cannot_accept_own_request: "cannotAcceptOwn",
  not_target_donor: "notTargetDonor",
  blood_group_not_compatible: "notCompatible",
  not_eligible_yet: "notEligibleYet",
  phone_required: "phoneRequired",
  already_responded: "alreadyResponded",
  not_allowed: "notAllowed",
  invalid_status: "notAllowed",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function mapError(message: string | undefined): ResponseErrorKey {
  return (message && CODES[message]) || "generic";
}

function refresh(requestId?: string) {
  if (requestId) revalidatePath(`/requests/${requestId}`);
  revalidatePath("/dashboard");
  revalidatePath("/requests");
}

/** A donor says "I'll donate". All rules are enforced again inside the database function. */
export async function acceptRequest(requestId: string, message: string): Promise<ResponseResult> {
  if (!UUID.test(requestId) || message.length > 300) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_request", {
    p_request_id: requestId,
    p_message: message.trim() || undefined,
  });
  if (error) return { ok: false, error: mapError(error.message) };

  refresh(requestId);
  return { ok: true };
}

type ResponseRpc = "withdraw_response" | "decline_response" | "mark_donated" | "mark_no_show";

async function respond(rpc: ResponseRpc, responseId: string, requestId: string): Promise<ResponseResult> {
  if (!UUID.test(responseId) || !UUID.test(requestId)) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { error } = await supabase.rpc(rpc, { p_response_id: responseId });
  if (error) return { ok: false, error: mapError(error.message) };

  refresh(requestId);
  return { ok: true };
}

/** Donor changes their mind. */
export async function withdrawResponse(responseId: string, requestId: string): Promise<ResponseResult> {
  return respond("withdraw_response", responseId, requestId);
}

/** Requester already has enough donors. */
export async function declineResponse(responseId: string, requestId: string): Promise<ResponseResult> {
  return respond("decline_response", responseId, requestId);
}

/** Requester confirms the donation happened. */
export async function markDonated(responseId: string, requestId: string): Promise<ResponseResult> {
  return respond("mark_donated", responseId, requestId);
}

/** Requester says the donor never came. */
export async function markNoShow(responseId: string, requestId: string): Promise<ResponseResult> {
  return respond("mark_no_show", responseId, requestId);
}
