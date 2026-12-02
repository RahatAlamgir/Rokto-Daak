"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/shared/form-alert";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { submitRating } from "../actions";
import { MAX_COMMENT } from "../schemas";
import { StarInput } from "./star-input";

interface RateCardProps {
  responseId: string;
  other: { full_name: string; avatar_path: string | null; updated_at: string };
  /** Already rated: show a thank-you line instead of the form. */
  rated?: boolean;
}

/** "Rate your experience": 1–5 stars and an optional comment. One rating per donation, no edits. */
export function RateCard({ responseId, other, rated }: RateCardProps) {
  const t = useTranslations("ratings");
  const te = useTranslations("errors");
  const router = useRouter();
  const headingId = useId();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (rated) {
    return (
      <p className="rounded-lg bg-success-soft p-3 text-[15px] font-semibold text-success-soft-foreground">
        {t("thanks", { name: other.full_name })}
      </p>
    );
  }

  function submit() {
    if (stars < 1) return setError(te("starsRequired"));
    setError(null);
    startTransition(async () => {
      const result = await submitRating({ responseId, stars, comment });
      if (!result.ok) return setError(te(result.error));
      toast.success(t("saved"));
      router.refresh();
    });
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
      <div className="flex items-center gap-3">
        <UserAvatar name={other.full_name} path={other.avatar_path} version={other.updated_at} size={40} />
        <div className="flex min-w-0 flex-col">
          <h2 id={headingId} className="text-base font-semibold">
            {t("title")}
          </h2>
          <span className="truncate text-sm text-muted-foreground">{t("rateName", { name: other.full_name })}</span>
        </div>
      </div>

      {error ? <FormAlert tone="error">{error}</FormAlert> : null}

      <StarInput value={stars} onChange={setStars} disabled={pending} labelledBy={headingId} />

      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        maxLength={MAX_COMMENT}
        rows={3}
        disabled={pending}
        aria-label={t("comment")}
        placeholder={t("commentPlaceholder")}
      />

      <p className="text-sm text-muted-foreground">{t("noEdit")}</p>

      <Button type="button" size="lg" className="w-full" disabled={pending || stars < 1} onClick={submit}>
        {pending ? t("saving") : t("submit")}
      </Button>
    </section>
  );
}
