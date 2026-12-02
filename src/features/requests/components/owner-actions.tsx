"use client";

import { CheckCircle2, Pencil, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { closeRequest } from "../actions";

type Closing = "fulfilled" | "cancelled";

/** Edit, mark fulfilled and cancel: shown only to the person who posted the request. */
export function OwnerActions({ requestId }: { requestId: string }) {
  const t = useTranslations("ownerActions");
  const te = useTranslations("errors");
  const router = useRouter();
  const [confirming, setConfirming] = useState<Closing | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    if (!confirming) return;
    startTransition(async () => {
      const result = await closeRequest(requestId, confirming);
      if (!result.ok) return void toast.error(te(result.error));
      toast.success(t(`${confirming}Done`));
      setConfirming(null);
      router.refresh();
    });
  }

  return (
    <section aria-label={t("title")} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
      <h2 className="text-lg font-semibold">{t("title")}</h2>
      <div className="grid gap-2 sm:grid-cols-3">
        <Link
          href={`/requests/${requestId}/edit`}
          className="flex h-12 items-center justify-center gap-2 rounded-md border-[1.5px] border-input bg-surface text-base font-semibold hover:bg-surface-muted"
        >
          <Pencil className="size-5" aria-hidden="true" />
          {t("edit")}
        </Link>
        <Button type="button" variant="outline" className="h-12 border-success text-success-soft-foreground" onClick={() => setConfirming("fulfilled")}>
          <CheckCircle2 aria-hidden="true" />
          {t("markFulfilled")}
        </Button>
        <Button type="button" variant="outline" className="h-12 border-danger text-danger-soft-foreground" onClick={() => setConfirming("cancelled")}>
          <XCircle aria-hidden="true" />
          {t("cancel")}
        </Button>
      </div>

      <Dialog open={confirming !== null} onOpenChange={(open) => !open && !pending && setConfirming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">{confirming ? t(`${confirming}Title`) : ""}</DialogTitle>
            <DialogDescription>{confirming ? t(`${confirming}Text`) : ""}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
              {t("back")}
            </Button>
            <Button type="button" disabled={pending} onClick={confirm}>
              {pending ? t("working") : t("confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
