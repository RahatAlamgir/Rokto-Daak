"use client";

import { CheckCircle2, Droplet, Info } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { acceptRequest, withdrawResponse } from "../actions";
import type { DonateState } from "../donate-state";
import { ContactCard } from "./contact-card";

interface DonatePanelProps {
  requestId: string;
  state: DonateState;
  /** My response id, needed to withdraw. */
  responseId?: string;
  /** The requester's contact, only present once I have accepted. */
  requester?: { name: string; phone: string; altPhone: string | null };
}

/** Everything a non-owner can do about a request: log in, accept, see contact, withdraw. */
export function DonatePanel({ requestId, state, responseId, requester }: DonatePanelProps) {
  const t = useTranslations("donate");
  const te = useTranslations("errors");
  const format = useFormatter();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function accept() {
    setError(null);
    startTransition(async () => {
      const result = await acceptRequest(requestId, message);
      if (!result.ok) return setError(te(result.error));
      toast.success(t("accepted"));
      setOpen(false);
      router.refresh();
    });
  }

  function withdraw() {
    if (!responseId) return;
    startTransition(async () => {
      const result = await withdrawResponse(responseId, requestId);
      if (!result.ok) return void toast.error(te(result.error));
      toast.success(t("withdrawn"));
      router.refresh();
    });
  }

  switch (state.kind) {
    case "owner":
    case "closed":
      return null;

    case "visitor":
      return (
        <Link
          href={`/login?next=${encodeURIComponent(`/requests/${requestId}`)}`}
          className="flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-lg font-bold text-primary-foreground hover:bg-primary-hover"
        >
          <Droplet className="size-5" aria-hidden="true" />
          {t("loginToDonate")}
        </Link>
      );

    case "directOther":
      return <FormAlert tone="error">{t("directOther")}</FormAlert>;

    case "ended":
      return <FormAlert tone="error">{t(`ended.${state.status}`)}</FormAlert>;

    case "blocked":
      return (
        <div className="flex flex-col gap-3">
          <Button type="button" size="lg" disabled className="w-full">
            <Droplet aria-hidden="true" />
            {t("button")}
          </Button>
          <p role="status" className="flex items-start gap-2 text-[15px] text-muted-foreground">
            <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <span>
              {state.reason === "notEligible" && state.eligibleFrom
                ? t("blocked.notEligible", { date: format.dateTime(state.eligibleFrom, { day: "numeric", month: "long" }) })
                : t(`blocked.${state.reason}`)}
              {state.reason === "noPhone" || state.reason === "noBloodGroup" ? (
                <>
                  {" "}
                  <Link href="/profile/edit" className="font-semibold text-primary underline">
                    {t("editProfile")}
                  </Link>
                </>
              ) : null}
            </span>
          </p>
        </div>
      );

    case "responded":
      return (
        <div className="flex flex-col gap-4 rounded-xl border-2 border-success bg-surface p-5">
          <p className="flex items-center gap-2 text-base font-bold text-success-soft-foreground">
            <CheckCircle2 className="size-5" aria-hidden="true" />
            {state.status === "donated" ? t("confirmed") : t("waiting")}
          </p>
          {requester ? (
            <ContactCard name={requester.name} phone={requester.phone} altPhone={requester.altPhone} roleLabel={t("requester")} />
          ) : null}
          {state.status === "accepted" ? (
            <Button type="button" variant="outline" size="lg" className="w-full" disabled={pending} onClick={withdraw}>
              {pending ? t("working") : t("withdraw")}
            </Button>
          ) : null}
        </div>
      );

    case "can":
      return (
        <>
          <Button type="button" size="lg" className="w-full" onClick={() => setOpen(true)}>
            <Droplet aria-hidden="true" />
            {t("button")}
          </Button>

          <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-lg font-semibold">{t("confirmTitle")}</DialogTitle>
                <DialogDescription>{t("confirmText")}</DialogDescription>
              </DialogHeader>
              <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
                {t("messageLabel")}
                <Textarea
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("messagePlaceholder")}
                  className="text-base font-normal leading-[1.65]"
                />
              </label>
              {error ? <FormAlert tone="error">{error}</FormAlert> : null}
              <DialogFooter className="flex-row justify-end gap-2">
                <Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(false)}>
                  {t("back")}
                </Button>
                <Button type="button" disabled={pending} onClick={accept}>
                  {pending ? t("working") : t("confirm")}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      );
  }
}
