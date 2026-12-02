import { createClient } from "@/lib/supabase/server";
import { CARD_SELECT } from "@/features/requests/queries";

/** The logged-in donor's own response to a request, if any. */
export async function getMyResponse(requestId: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("request_responses")
    .select("id, status, message, donated_at")
    .eq("request_id", requestId)
    .eq("donor_id", userId)
    .maybeSingle();
  return data;
}

/** Owner view: everyone who responded to this request, with their public profile. */
export async function getResponsesForOwner(requestId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("request_responses")
    .select(
      `id, status, message, donated_at, created_at,
       donor:profiles!donor_id (id, full_name, blood_group, avatar_path, rating_avg, rating_count, donation_count, updated_at)`,
    )
    .eq("request_id", requestId)
    .neq("status", "withdrawn")
    .order("created_at", { ascending: true });
  return data ?? [];
}

/**
 * Phone numbers, through the only door the database allows: `get_request_contacts()`.
 * The requester gets the donors who accepted; an accepted donor gets the requester.
 */
export async function getContacts(requestId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_request_contacts", { p_request_id: requestId });
  return data ?? [];
}

export type OwnerResponse = Awaited<ReturnType<typeof getResponsesForOwner>>[number];

/** Dashboard: requests I posted. */
export async function getMyRequests(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blood_requests")
    .select(CARD_SELECT)
    .eq("requester_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

/** Dashboard: requests I said yes to. */
export async function getMyDonations(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("request_responses")
    .select(
      `id, status, created_at,
       request:blood_requests (id, blood_group, hospital_name, district, upazila, needed_by, urgency, status)`,
    )
    .eq("donor_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  return data ?? [];
}

export type MyDonation = Awaited<ReturnType<typeof getMyDonations>>[number];
