import { describe, expect, it } from "vitest";
import {
  BLOOD_GROUPS,
  DONATION_GAP_DAYS,
  ageFromBirthDate,
  canDonateTo,
  compatibleDonorGroups,
  compatibleRecipientGroups,
  displayBloodGroup,
  isEligible,
  nextEligibleDate,
} from "@/lib/blood";

describe("blood compatibility", () => {
  it("O- can only receive from O-", () => {
    expect(compatibleDonorGroups("O-")).toEqual(["O-"]);
  });

  it("AB+ can receive from everyone", () => {
    expect(compatibleDonorGroups("AB+")).toHaveLength(8);
  });

  it("O- can donate to every group", () => {
    expect(compatibleRecipientGroups("O-")).toEqual([...BLOOD_GROUPS]);
  });

  it("AB+ can donate only to AB+", () => {
    expect(compatibleRecipientGroups("AB+")).toEqual(["AB+"]);
  });

  it("canDonateTo matches the table", () => {
    expect(canDonateTo("A+", "A-")).toBe(false);
    expect(canDonateTo("A-", "A+")).toBe(true);
    expect(canDonateTo("O+", "B+")).toBe(true);
  });

  it("every donor/recipient pair agrees both ways", () => {
    for (const r of BLOOD_GROUPS) {
      for (const d of compatibleDonorGroups(r)) {
        expect(compatibleRecipientGroups(d)).toContain(r);
      }
    }
  });
});

describe("eligibility", () => {
  const today = new Date(2026, 11, 2);

  it("never donated: eligible", () => {
    expect(isEligible(null, today)).toBe(true);
    expect(nextEligibleDate(null)).toBeNull();
  });

  it("exactly the gap ago: eligible", () => {
    const last = new Date(2026, 11, 2 - DONATION_GAP_DAYS);
    expect(isEligible(last, today)).toBe(true);
  });

  it("one day short: not eligible", () => {
    const last = new Date(2026, 11, 2 - DONATION_GAP_DAYS + 1);
    expect(isEligible(last, today)).toBe(false);
  });

  it("next eligible date is the gap after the last donation", () => {
    const next = nextEligibleDate(new Date(2026, 0, 1));
    expect(next?.getFullYear()).toBe(2026);
    expect(next?.getMonth()).toBe(4); // 1 Jan + 120 days = 1 May
    expect(next?.getDate()).toBe(1);
  });
});

describe("helpers", () => {
  it("shows a typographic minus", () => {
    expect(displayBloodGroup("O-")).toBe("O−");
    expect(displayBloodGroup("AB+")).toBe("AB+");
  });

  it("computes age", () => {
    const today = new Date(2026, 5, 15);
    expect(ageFromBirthDate(new Date(2000, 5, 15), today)).toBe(26);
    expect(ageFromBirthDate(new Date(2000, 5, 16), today)).toBe(25);
  });
});
