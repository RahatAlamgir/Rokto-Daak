import { canDonateTo, isEligible, nextEligibleDate, type BloodGroup } from "@/lib/blood";

export type ResponseStatus = "accepted" | "withdrawn" | "declined" | "donated" | "no_show";

export type DonateState =
  /** Not logged in: show "Log in to donate". */
  | { kind: "visitor" }
  /** The requester: no donate button at all. */
  | { kind: "owner" }
  /** Request is closed: nothing to do. */
  | { kind: "closed" }
  /** Already accepted or donated: show contact + withdraw. */
  | { kind: "responded"; status: "accepted" | "donated" }
  /** The requester declined or marked no-show: the donor can't accept again. */
  | { kind: "ended"; status: "declined" | "no_show" }
  /** Direct request sent to somebody else. */
  | { kind: "directOther" }
  /** Can't donate: show the reason (and the share button). */
  | { kind: "blocked"; reason: "noBloodGroup" | "incompatible" | "notEligible" | "noPhone"; eligibleFrom?: Date }
  /** Ready to accept. */
  | { kind: "can" };

interface DonateStateInput {
  userId: string | null;
  request: {
    requester_id: string;
    target_donor_id: string | null;
    blood_group: BloodGroup;
    status: string;
  };
  profile: { blood_group: BloodGroup | null; last_donated_at: string | null } | null;
  hasPhone: boolean;
  myResponseStatus: ResponseStatus | null;
}

/**
 * Decides what a visitor sees in the "donate" area of a request.
 * The database enforces the same rules in `accept_request()`; this only picks the right message.
 */
export function getDonateState(input: DonateStateInput): DonateState {
  const { userId, request, profile, hasPhone, myResponseStatus } = input;

  if (!userId) return { kind: "visitor" };
  if (request.requester_id === userId) return { kind: "owner" };

  if (myResponseStatus === "accepted" || myResponseStatus === "donated") {
    return { kind: "responded", status: myResponseStatus };
  }
  if (request.status !== "open") return { kind: "closed" };
  if (myResponseStatus === "declined" || myResponseStatus === "no_show") {
    return { kind: "ended", status: myResponseStatus };
  }
  if (request.target_donor_id && request.target_donor_id !== userId) return { kind: "directOther" };

  if (!profile?.blood_group) return { kind: "blocked", reason: "noBloodGroup" };
  if (!canDonateTo(profile.blood_group, request.blood_group)) return { kind: "blocked", reason: "incompatible" };

  const last = profile.last_donated_at ? new Date(profile.last_donated_at) : null;
  if (!isEligible(last)) {
    return { kind: "blocked", reason: "notEligible", eligibleFrom: nextEligibleDate(last) ?? undefined };
  }
  if (!hasPhone) return { kind: "blocked", reason: "noPhone" };

  return { kind: "can" };
}
