"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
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
import { Input } from "@/components/ui/input";
import { deleteAccount } from "../actions";

const WORD = "DELETE";

/** Danger zone. Needs the word DELETE typed in, so it can't happen by accident. */
export function DeleteAccountCard() {
  const t = useTranslations("settings");
  const te = useTranslations("errors");
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirm() {
    setError(null);
    startTransition(async () => {
      // On success the action redirects, so a result only comes back for a failure.
      const result = await deleteAccount(text);
      if (result && !result.ok) setError(te(result.error));
    });
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-danger bg-danger-soft p-5 text-danger-soft-foreground">
      <h2 className="text-lg font-semibold">{t("deleteTitle")}</h2>
      <p className="text-[15px] leading-6">{t("deleteText")}</p>
      <Button type="button" variant="destructive" className="h-12" onClick={() => setOpen(true)}>
        {t("deleteButton")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("deleteConfirmTitle")}</DialogTitle>
            <DialogDescription>{t("deleteConfirmText", { word: WORD })}</DialogDescription>
          </DialogHeader>
          {error ? <FormAlert tone="error">{error}</FormAlert> : null}
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t("deleteTypeLabel", { word: WORD })}
            autoComplete="off"
            autoCapitalize="characters"
            disabled={pending}
          />
          <DialogFooter>
            <Button type="button" variant="outline" className="h-12" onClick={() => setOpen(false)} disabled={pending}>
              {t("cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              className="h-12"
              disabled={pending || text.trim() !== WORD}
              onClick={confirm}
            >
              {pending ? t("deleting") : t("deleteConfirmButton")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
