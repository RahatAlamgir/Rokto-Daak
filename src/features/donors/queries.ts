import { DONATION_GAP_DAYS, compatibleDonorGroups, type BloodGroup } from "@/lib/blood";
import { createClient } from "@/lib/supabase/server";

export const DONORS_PAGE_SIZE = 20;
/** Enough for any district for now. Sorting happens in memory, so this keeps it fast. */
const MAX_MATCHES = 200;

interface SearchParams {
  /** Blood group of the patient. */
  group: BloodGroup;
  district: string;
  /** Also include donors whose group is compatible, not only exact matches. */
  compatible: boolean;
  /** The searching user, who is never shown in their own results. */
  excludeId: string;
  /** How many results to return (page × page size). */
  limit: number;
}

/**
 * Donors who are available, eligible to donate today, in the district and able to give to
 * the patient's group. Exact blood group matches come first, then the best rated.
 */
export async function searchDonors({ group, district, compatible, excludeId, limit }: SearchParams) {
  const supabase = await createClient();
  const groups = compatible ? [...compatibleDonorGroups(group)] : [group];
  const eligibleSince = new Date(Date.now() - DONATION_GAP_DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const { data } = await supabase
    .from("profiles")
    .select(
      "id, full_name, blood_group, district, upazila, avatar_path, rating_avg, rating_count, donation_count, last_donated_at, updated_at",
    )
    .eq("is_available", true)
    .eq("is_onboarded", true)
    .eq("district", district)
    .in("blood_group", groups)
    .or(`last_donated_at.is.null,last_donated_at.lte.${eligibleSince}`)
    .neq("id", excludeId)
    .limit(MAX_MATCHES);

  const sorted = (data ?? []).sort((a, b) => {
    const exact = Number(b.blood_group === group) - Number(a.blood_group === group);
    if (exact !== 0) return exact;
    const rating = Number(b.rating_avg) - Number(a.rating_avg);
    if (rating !== 0) return rating;
    return b.donation_count - a.donation_count;
  });

  return { items: sorted.slice(0, limit), hasMore: sorted.length > limit };
}

export type DonorResult = Awaited<ReturnType<typeof searchDonors>>["items"][number];
