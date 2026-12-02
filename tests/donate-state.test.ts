import { describe, expect, it } from "vitest";
import { getDonateState } from "@/features/responses/donate-state";

const base = {
  userId: "donor-1",
  request: { requester_id: "owner-1", target_donor_id: null, blood_group: "O+" as const, status: "open" },
  profile: { blood_group: "O-" as const, last_donated_at: null },
  hasPhone: true,
  myResponseStatus: null,
};

describe("getDonateState", () => {
  it("visitor must log in", () => {
    expect(getDonateState({ ...base, userId: null }).kind).toBe("visitor");
  });

  it("the requester gets no donate button", () => {
    expect(getDonateState({ ...base, userId: "owner-1" }).kind).toBe("owner");
  });

  it("a compatible, eligible donor can accept", () => {
    expect(getDonateState(base).kind).toBe("can");
  });

  it("blocks without a blood group", () => {
    const s = getDonateState({ ...base, profile: { blood_group: null, last_donated_at: null } });
    expect(s).toEqual({ kind: "blocked", reason: "noBloodGroup" });
  });

  it("blocks an incompatible group", () => {
    const s = getDonateState({ ...base, profile: { blood_group: "A+", last_donated_at: null } });
    expect(s).toEqual({ kind: "blocked", reason: "incompatible" });
  });

  it("blocks a donor who gave blood recently and says when they can again", () => {
    const recent = new Date();
    recent.setDate(recent.getDate() - 10);
    const s = getDonateState({ ...base, profile: { blood_group: "O-", last_donated_at: recent.toISOString().slice(0, 10) } });
    expect(s.kind).toBe("blocked");
    if (s.kind === "blocked") {
      expect(s.reason).toBe("notEligible");
      expect(s.eligibleFrom).toBeInstanceOf(Date);
    }
  });

  it("blocks a donor without a phone number", () => {
    expect(getDonateState({ ...base, hasPhone: false })).toEqual({ kind: "blocked", reason: "noPhone" });
  });

  it("shows the responded state with contact for accepted and donated", () => {
    expect(getDonateState({ ...base, myResponseStatus: "accepted" })).toEqual({ kind: "responded", status: "accepted" });
    expect(getDonateState({ ...base, myResponseStatus: "donated" })).toEqual({ kind: "responded", status: "donated" });
  });

  it("a withdrawn donor can accept again", () => {
    expect(getDonateState({ ...base, myResponseStatus: "withdrawn" }).kind).toBe("can");
  });

  it("a declined or no-show donor cannot accept again", () => {
    expect(getDonateState({ ...base, myResponseStatus: "declined" })).toEqual({ kind: "ended", status: "declined" });
    expect(getDonateState({ ...base, myResponseStatus: "no_show" })).toEqual({ kind: "ended", status: "no_show" });
  });

  it("closed requests show nothing to do", () => {
    expect(getDonateState({ ...base, request: { ...base.request, status: "fulfilled" } }).kind).toBe("closed");
  });

  it("a direct request for someone else is blocked", () => {
    const s = getDonateState({ ...base, request: { ...base.request, target_donor_id: "someone-else" } });
    expect(s.kind).toBe("directOther");
  });

  it("a direct request for me is allowed", () => {
    const s = getDonateState({ ...base, request: { ...base.request, target_donor_id: "donor-1" } });
    expect(s.kind).toBe("can");
  });
});
