"use client";

import { CheckCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { markAllRead } from "../actions";

export function MarkAllReadButton() {
  const t = useTranslations("notifications");
  const [pending, startTransition] = useTransition();

  return (
    <Button type="button" variant="outline" disabled={pending} onClick={() => startTransition(() => void markAllRead())}>
      <CheckCheck aria-hidden="true" />
      {t("markAllRead")}
    </Button>
  );
}
