import { createClient } from "@/lib/supabase/server";

const PERSON = "id, full_name, avatar_path, updated_at";

export interface RatingTask {
  responseId: string;
  requestId: string;
  hospital: string;
  /** The person I'm asked to rate. */
  other: { id: string; full_name: string; avatar_path: string | null; updated_at: string };
}

/** Which of these donations have I already rated? */
export async function getRatedResponseIds(userId: string, responseIds: string[]): Promise<Set<string>> {
  if (responseIds.length === 0) return new Set();
  const supabase = await createClient();
  const { data } = await supabase
    .from("ratings")
    .select("response_id")
    .eq("rater_id", userId)
    .in("response_id", responseIds);
  return new Set((data ?? []).map((r) => r.response_id));
}

/** Dashboard: finished donations I haven't rated yet (as donor or as requester). */
export async function getRatingTasks(userId: string): Promise<RatingTask[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("request_responses")
    .select(
      `id, donor_id,
       donor:profiles!donor_id (${PERSON}),
       request:blood_requests!inner (id, hospital_name, requester_id, requester:profiles!requester_id (${PERSON}))`,
    )
    .eq("status", "donated")
    .order("donated_at", { ascending: false })
    .limit(50);

  const rows = data ?? [];
  const rated = await getRatedResponseIds(
    userId,
    rows.map((r) => r.id),
  );

  const tasks: RatingTask[] = [];
  for (const r of rows) {
    if (rated.has(r.id) || !r.request) continue;
    const other = r.donor_id === userId ? r.request.requester : r.request.requester_id === userId ? r.donor : null;
    if (!other) continue;
    tasks.push({ responseId: r.id, requestId: r.request.id, hospital: r.request.hospital_name, other });
  }
  return tasks;
}

/** Latest reviews written about someone, newest first. */
export async function getReviews(userId: string, limit = 10) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("ratings")
    .select(`id, stars, comment, created_at, rater:profiles!rater_id (${PERSON})`)
    .eq("ratee_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export type Review = Awaited<ReturnType<typeof getReviews>>[number];
