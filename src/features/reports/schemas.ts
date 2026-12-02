import { z } from "zod";

export const REPORT_REASONS = ["fake_request", "asking_money", "harassment", "wrong_info", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const MAX_DETAILS = 400;

export const reportSchema = z
  .object({
    targetType: z.enum(["user", "request"]),
    targetId: z.string().uuid(),
    reason: z.enum(REPORT_REASONS, { error: "reasonRequired" }),
    details: z.string().trim().max(MAX_DETAILS, "detailsLong"),
  })
  // "Other" has no ready-made label, so it needs a few words of explanation.
  .refine((v) => v.reason !== "other" || v.details.length >= 5, { error: "detailsRequired", path: ["details"] });

export type ReportInput = z.input<typeof reportSchema>;
