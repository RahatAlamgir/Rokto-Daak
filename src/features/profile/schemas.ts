import { z } from "zod";
import { BLOOD_GROUPS } from "@/lib/blood";
import { findDistrict } from "@/lib/data/bd-locations";
import { isValidPhone } from "@/lib/phone";

// Error messages are keys under `errors` in messages/*.json.
const today = () => new Date().toISOString().slice(0, 10);

/** "" or a YYYY-MM-DD date that is not in the future. */
const optionalPastDate = z
  .string()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), { error: "dateInvalid" })
  .refine((v) => v === "" || v <= today(), { error: "dateFuture" });

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, { error: "nameShort" }).max(80, { error: "nameLong" }),
  bloodGroup: z.enum(BLOOD_GROUPS).nullable(),
  district: z
    .string()
    .min(1, { error: "districtRequired" })
    .refine((v) => findDistrict(v) !== undefined, { error: "districtRequired" }),
  upazila: z.string().trim().max(80, { error: "upazilaLong" }),
  phone: z
    .string()
    .trim()
    .min(1, { error: "required" })
    .refine(isValidPhone, { error: "phoneInvalid" }),
  gender: z.enum(["male", "female", "other"]).nullable(),
  dateOfBirth: optionalPastDate,
  lastDonatedAt: optionalPastDate,
  isAvailable: z.boolean(),
  bio: z.string().trim().max(300, { error: "bioLong" }),
});

export type ProfileValues = z.infer<typeof profileSchema>;

/** Fields checked on each onboarding step before moving on. */
export const ONBOARDING_STEP_FIELDS = {
  1: [],
  2: ["district", "upazila"],
  3: ["fullName", "phone", "dateOfBirth", "lastDonatedAt"],
} as const satisfies Record<1 | 2 | 3, readonly (keyof ProfileValues)[]>;
