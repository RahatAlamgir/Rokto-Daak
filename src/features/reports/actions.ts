"use server";

import { createClient } from "@/lib/supabase/server";
import { reportSchema, type ReportInput } from "./schemas";

export type ReportErrorKey =
  | "notLoggedIn"
  | "invalidInput"
  | "reasonRequired"
  | "detailsRequired"
  | "detailsLong"
  | "cannotReportOwn"
  | "alreadyReported"
  | "generic";

export type ReportResult = { ok: true } | { ok: false; error: ReportErrorKey };

/** Saves a report. Admins read them in the Supabase dashboard for now (see Plan F10). */
export async function submitReport(input: ReportInput): Promise<ReportResult> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message;
    return {
      ok: false,
      error:
        message === "reasonRequired" || message === "detailsRequired" || message === "detailsLong"
          ? message
          : "invalidInput",
    };
  }
  const { targetType, targetId, reason, details } = parsed.data;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { ok: false, error: "notLoggedIn" };

  // You can't report yourself or your own request.
  if (targetType === "user" && targetId === auth.user.id) return { ok: false, error: "cannotReportOwn" };
  if (targetType === "request") {
    const { data } = await supabase.from("blood_requests").select("requester_id").eq("id", targetId).maybeSingle();
    if (!data) return { ok: false, error: "invalidInput" };
    if (data.requester_id === auth.user.id) return { ok: false, error: "cannotReportOwn" };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: auth.user.id,
    target_type: targetType,
    target_id: targetId,
    reason: details ? `${reason}: ${details}` : reason,
  });
  if (error) return { ok: false, error: error.code === "23505" ? "alreadyReported" : "generic" };
  return { ok: true };
}
