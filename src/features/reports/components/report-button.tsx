"use client";

import { Flag } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/shared/form-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { submitReport } from "../actions";
import { MAX_DETAILS, REPORT_REASONS, type ReportReason } from "../schemas";

interface ReportButtonProps {
  targetType: "user" | "request";
  targetId: string;
}

/** Small "Report" link that opens a dialog with the reasons. */
export function ReportButton({ targetType, targetId }: ReportButtonProps) {
  const t = useTranslations("reports");
  const te = useTranslations("errors");
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function send() {
    if (!reason) return setError(te("reasonRequired"));
    setError(null);
    startTransition(async () => {
      const result = await submitReport({ targetType, targetId, reason, details });
      if (!result.ok) return setError(te(result.error));
      toast.success(t("sent"));
      setOpen(false);
      setReason(null);
      setDetails("");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto flex min-h-11 items-center gap-2 px-3 text-[15px] font-semibold text-muted-foreground hover:text-foreground"
      >
        <Flag className="size-4" aria-hidden="true" />
        {t(targetType === "user" ? "reportUser" : "reportRequest")}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>

          {error ? <FormAlert tone="error">{error}</FormAlert> : null}

          <fieldset className="flex flex-col gap-1" disabled={pending}>
            <legend className="sr-only">{t("reasonLegend")}</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="flex min-h-11 items-center gap-3 rounded-md px-2 text-base hover:bg-surface-muted">
                <input
                  type="radio"
                  name="report-reason"
                  value={r}
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="size-5 accent-primary"
                />
                {t(`reasons.${r}`)}
              </label>
            ))}
          </fieldset>

          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={MAX_DETAILS}
            rows={3}
            disabled={pending}
            aria-label={t("details")}
            placeholder={t("detailsPlaceholder")}
          />

          <DialogFooter>
            <Button type="button" variant="outline" className="h-12" onClick={() => setOpen(false)} disabled={pending}>
              {t("cancel")}
            </Button>
            <Button type="button" className="h-12" onClick={send} disabled={pending || !reason}>
              {pending ? t("sending") : t("send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
