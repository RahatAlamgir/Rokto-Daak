export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export function isBloodGroup(value: string): value is BloodGroup {
  return (BLOOD_GROUPS as readonly string[]).includes(value);
}

/** Shows a typographic minus ("O−") instead of the hyphen stored in the database. */
export function displayBloodGroup(group: BloodGroup): string {
  return group.replace("-", "−");
}

/** Who can give red cells to a recipient. Same table as `compatible_donor_groups()` in SQL. */
const DONORS_FOR: Record<BloodGroup, readonly BloodGroup[]> = {
  "O-": ["O-"],
  "O+": ["O-", "O+"],
  "A-": ["O-", "A-"],
  "A+": ["O-", "O+", "A-", "A+"],
  "B-": ["O-", "B-"],
  "B+": ["O-", "O+", "B-", "B+"],
  "AB-": ["O-", "A-", "B-", "AB-"],
  "AB+": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
};

/** Donor groups that can give to this recipient group. */
export function compatibleDonorGroups(recipient: BloodGroup): readonly BloodGroup[] {
  return DONORS_FOR[recipient];
}

/** Recipient groups this donor group can give to. */
export function compatibleRecipientGroups(donor: BloodGroup): BloodGroup[] {
  return BLOOD_GROUPS.filter((r) => DONORS_FOR[r].includes(donor));
}

export function canDonateTo(donor: BloodGroup, recipient: BloodGroup): boolean {
  return DONORS_FOR[recipient].includes(donor);
}

/** Minimum days between whole-blood donations. Keep in sync with `donation_gap_days()` in SQL. */
export const DONATION_GAP_DAYS = 120;

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

/** The first day the donor may give blood again. `null` means no previous donation. */
export function nextEligibleDate(lastDonated: Date | null): Date | null {
  if (!lastDonated) return null;
  const next = new Date(lastDonated);
  next.setDate(next.getDate() + DONATION_GAP_DAYS);
  return next;
}

export function isEligible(lastDonated: Date | null, today: Date = new Date()): boolean {
  if (!lastDonated) return true;
  return toUtcDay(today) - toUtcDay(lastDonated) >= DONATION_GAP_DAYS * DAY_MS;
}

/** Age in whole years. Used only for a UI warning when outside 18–60. */
export function ageFromBirthDate(birth: Date, today: Date = new Date()): number {
  let age = today.getFullYear() - birth.getFullYear();
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}
