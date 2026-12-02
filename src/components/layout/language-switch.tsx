"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/i18n/actions";

export function LanguageSwitch() {
  const t = useTranslations("settings");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const next = locale === "bn" ? "en" : "bn";

  return (
    <Button
      type="button"
      variant="outline"
      className="h-11 min-w-11 px-3 text-sm font-semibold"
      disabled={pending}
      aria-label={`${locale === "bn" ? "EN" : "বাং"}, ${locale === "bn" ? t("switchToEnglish") : t("switchToBangla")}`}
      onClick={() => startTransition(() => setLocale(next))}
    >
      {locale === "bn" ? "EN" : "বাং"}
    </Button>
  );
}
