"use client";

import { Check, Star, UserX, X } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { declineResponse, markDonated, markNoShow } from "../actions";
import type { OwnerResponse } from "../queries";
import { ContactCard } from "./contact-card";

type Action = "donated" | "noShow" | "declined";

interface OwnerResponsesProps {
  requestId: string;
  responses: OwnerResponse[];
  /** Donor phone numbers by user id, from `get_request_contacts()`. */
  phones: Record<string, string>;
}

const STATUS_TONE: Record<string, string> = {
  accepted: "bg-info-soft text-info-soft-foreground",
  donated: "bg-success-soft text-success-soft-foreground",
  declined: "bg-surface-muted text-muted-foreground",
  no_show: "bg-warning-soft text-warning-soft-foreground",
};

export function OwnerResponses({ requestId, responses, phones }: OwnerResponsesProps) {
  const t = useTranslations("responses");
  const te = useTranslations("errors");
  const format = useFormatter();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<{ action: Action; responseId: string; name: string } | null>(null);

  function run() {
    if (!confirming) return;
    const { action, responseId } = confirming;
    const fn = action === "donated" ? markDonated : action === "noShow" ? markNoShow : declineResponse;

    startTransition(async () => {
      const result = await fn(responseId, requestId);
      if (!result.ok) return void toast.error(te(result.error));
      toast.success(t(`${action}Done`));
      setConfirming(null);
      router.refresh();
    });
  }

  return (
    <section aria-labelledby="responses-heading" className="flex flex-col gap-3">
      <h2 id="responses-heading" className="text-lg font-semibold">
        {t("title")}
      </h2>

      {responses.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-center text-base text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {responses.map((r) => {
            const donor = r.donor;
            if (!donor) return null;
            const phone = phones[donor.id];
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
                <div className="flex items-center gap-3">
                  <UserAvatar name={donor.full_name} path={donor.avatar_path} version={donor.updated_at} size={40} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/donors/${donor.id}`} className="truncate text-base font-semibold hover:underline">
                      {donor.full_name}
                    </Link>
                    <span className="flex items-center gap-2 text-sm text-muted-foreground">
                      {donor.rating_count > 0 ? (
                        <span className="flex items-center gap-1">
                          <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
                          {format.number(Number(donor.rating_avg), { maximumFractionDigits: 1 })}
                        </span>
                      ) : (
                        t("newDonor")
                      )}
                      <span aria-hidden="true">·</span>
                      {t("donations", { count: donor.donation_count })}
                    </span>
                  </div>
                  {donor.blood_group ? <BloodGroupBadge group={donor.blood_group} size="S" /> : null}
                </div>

                <span
                  className={cn(
                    "w-fit rounded-full px-2.5 py-0.5 text-[13px] font-semibold",
                    STATUS_TONE[r.status] ?? STATUS_TONE.declined,
                  )}
                >
                  {t(`status.${r.status}`)}
                </span>

                {r.message ? (
                  <p className="rounded-md bg-surface-muted p-3 text-[15px] leading-6">&ldquo;{r.message}&rdquo;</p>
                ) : null}

                {phone && (r.status === "accepted" || r.status === "donated") ? (
                  <ContactCard name={donor.full_name} phone={phone} roleLabel={t("donor")} />
                ) : null}

                {r.status === "accepted" ? (
                  <div className="grid gap-2 sm:grid-cols-3">
                    <Button
                      type="button"
                      className="h-12 bg-success text-primary-foreground hover:bg-success/90 dark:text-background"
                      onClick={() => setConfirming({ action: "donated", responseId: r.id, name: donor.full_name })}
                    >
                      <Check aria-hidden="true" />
                      {t("markDonated")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12"
                      onClick={() => setConfirming({ action: "noShow", responseId: r.id, name: donor.full_name })}
                    >
                      <UserX aria-hidden="true" />
                      {t("noShow")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-12"
                      onClick={() => setConfirming({ action: "declined", responseId: r.id, name: donor.full_name })}
                    >
                      <X aria-hidden="true" />
                      {t("decline")}
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={confirming !== null} onOpenChange={(open) => !open && !pending && setConfirming(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">
              {confirming ? t(`${confirming.action}Title`, { name: confirming.name }) : ""}
            </DialogTitle>
            <DialogDescription>{confirming ? t(`${confirming.action}Text`) : ""}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" disabled={pending} onClick={() => setConfirming(null)}>
              {t("back")}
            </Button>
            <Button type="button" disabled={pending} onClick={run}>
              {pending ? t("working") : t("confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
