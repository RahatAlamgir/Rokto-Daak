import { z } from "zod";
import { BLOOD_GROUPS } from "@/lib/blood";
import { findDistrict } from "@/lib/data/bd-locations";
import { isValidPhone } from "@/lib/phone";

// Error messages are keys under `errors` in messages/*.json.
export const MAX_OPEN_REQUESTS = 3;
export const MAX_DAYS_AHEAD = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export const URGENCIES = ["critical", "urgent", "normal"] as const;
export type Urgency = (typeof URGENCIES)[number];

/**
 * The browser sends an ISO string (converted from the user's local time) so the server never
 * has to guess the timezone. The form itself validates the local `datetime-local` text.
 */
const neededBy = z
  .string()
  .min(1, { error: "neededByRequired" })
  .refine((v) => !Number.isNaN(Date.parse(v)), { error: "dateInvalid" })
  .refine((v) => Date.parse(v) > Date.now() - 5 * 60 * 1000, { error: "neededByPast" })
  .refine((v) => Date.parse(v) <= Date.now() + MAX_DAYS_AHEAD * DAY_MS, { error: "neededByFar" });

const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidPhone(v), { error: "phoneInvalid" });

export const requestSchema = z.object({
  patientName: z.string().trim().min(2, { error: "nameShort" }).max(80, { error: "nameLong" }),
  patientCondition: z.string().trim().max(120, { error: "conditionLong" }),
  bloodGroup: z
    .enum(BLOOD_GROUPS)
    .nullable()
    .refine((v) => v !== null, { error: "bloodRequired" }),
  unitsNeeded: z.number({ error: "required" }).int().min(1, { error: "unitsRange" }).max(10, { error: "unitsRange" }),
  urgency: z.enum(URGENCIES),
  neededBy,
  hospitalName: z.string().trim().min(2, { error: "hospitalShort" }).max(120, { error: "hospitalLong" }),
  hospitalAddress: z.string().trim().max(200, { error: "addressLong" }),
  district: z
    .string()
    .min(1, { error: "districtRequired" })
    .refine((v) => findDistrict(v) !== undefined, { error: "districtRequired" }),
  upazila: z.string().trim().max(80, { error: "upazilaLong" }),
  phone: z.string().trim().min(1, { error: "required" }).refine(isValidPhone, { error: "phoneInvalid" }),
  altPhone: optionalPhone,
  note: z.string().trim().max(500, { error: "noteLong" }),
});

/** What the form holds while editing (blood group may still be empty). */
export type RequestInput = z.input<typeof requestSchema>;
/** What the server receives after validation. */
export type RequestValues = z.output<typeof requestSchema>;

export const feedFilterSchema = z.object({
  group: z.enum(BLOOD_GROUPS).nullable(),
  district: z.string().max(40),
  canDonate: z.boolean(),
  page: z.number().int().min(0).max(500),
});
export type FeedFilters = z.infer<typeof feedFilterSchema>;
