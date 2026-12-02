import { compatibleRecipientGroups, type BloodGroup } from "@/lib/blood";
import { createClient } from "@/lib/supabase/server";
import type { FeedFilters } from "./schemas";

export const PAGE_SIZE = 20;
/** A request stays visible this long after its "needed by" time. */
const GRACE_MS = 12 * 60 * 60 * 1000;

/** Columns shown on a request card, plus the requester's public profile. */
export const CARD_SELECT = `
  id, blood_group, urgency, units_needed, units_fulfilled, accepted_count, hospital_name,
  district, upazila, needed_by, status, target_donor_id,
  requester:profiles!requester_id (id, full_name, avatar_path, rating_avg, rating_count, updated_at),
  target:profiles!target_donor_id (id, full_name)
` as const;

const openSince = () => new Date(Date.now() - GRACE_MS).toISOString();

/**
 * One page of the public feed: open requests, most urgent first, then soonest.
 * `donorGroup` is needed for the "requests I can donate to" filter.
 */
export async function getFeedPage(filters: FeedFilters, donorGroup: BloodGroup | null) {
  const supabase = await createClient();

  let query = supabase
    .from("blood_requests")
    .select(CARD_SELECT)
    .eq("status", "open")
    .gt("needed_by", openSince());

  if (filters.canDonate && donorGroup) {
    query = query.in("blood_group", compatibleRecipientGroups(donorGroup));
  } else if (filters.group) {
    query = query.eq("blood_group", filters.group);
  }
  if (filters.district) query = query.eq("district", filters.district);

  // Enum order is critical → urgent → normal, so ascending puts the most urgent first.
  const from = filters.page * PAGE_SIZE;
  const { data } = await query
    .order("urgency", { ascending: true })
    .order("needed_by", { ascending: true })
    .range(from, from + PAGE_SIZE); // one extra row tells us whether there is a next page

  const rows = data ?? [];
  return { items: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}

export async function getUrgentRequests(limit: number) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blood_requests")
    .select(CARD_SELECT)
    .eq("status", "open")
    .gt("needed_by", openSince())
    .order("urgency", { ascending: true })
    .order("needed_by", { ascending: true })
    .limit(limit);
  return data ?? [];
}

export async function countOpenRequests() {
  const supabase = await createClient();
  const { count } = await supabase
    .from("blood_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "open")
    .gt("needed_by", openSince());
  return count ?? 0;
}

/** Full public request plus the requester's public profile. */
export async function getRequest(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blood_requests")
    .select(
      `*, requester:profiles!requester_id (id, full_name, avatar_path, rating_avg, rating_count, donation_count, updated_at),
       target:profiles!target_donor_id (id, full_name)`,
    )
    .eq("id", id)
    .maybeSingle();
  return data;
}

/** The requester's own contact numbers (RLS only lets the owner read them). */
export async function getOwnRequestContact(id: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("request_contacts").select("phone, alt_phone").eq("request_id", id).maybeSingle();
  return data;
}

export async function countMyOpenRequests(userId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("blood_requests")
    .select("id", { count: "exact", head: true })
    .eq("requester_id", userId)
    .eq("status", "open")
    .gt("needed_by", openSince());
  return count ?? 0;
}

export type RequestCardData = NonNullable<Awaited<ReturnType<typeof getUrgentRequests>>>[number];
