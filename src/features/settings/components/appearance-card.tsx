"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useSyncExternalStore, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setLocale } from "@/i18n/actions";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const THEMES = ["light", "dark", "system"] as const;

function Choice({ active, children, ...props }: React.ComponentProps<typeof Button> & { active: boolean }) {
  return (
    <Button
      type="button"
      variant={active ? "default" : "outline"}
      aria-pressed={active}
      className={cn("h-12 flex-1 text-base", !active && "bg-surface")}
      {...props}
    >
      {children}
    </Button>
  );
}

/** Language and theme pickers. Both apply immediately. */
export function AppearanceCard() {
  const t = useTranslations("settings");
  const locale = useLocale();
  const { theme, setTheme } = useTheme();
  const [pending, startTransition] = useTransition();
  // The saved theme is only known in the browser. Wait for it so server and client markup match.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t("language")}</h2>
        <div className="flex gap-2" role="group" aria-label={t("language")}>
          {(["bn", "en"] as Locale[]).map((l) => (
            <Choice
              key={l}
              active={locale === l}
              disabled={pending}
              onClick={() => locale !== l && startTransition(() => setLocale(l))}
              lang={l}
            >
              {l === "bn" ? "বাংলা" : "English"}
            </Choice>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-lg font-semibold">{t("theme")}</h2>
        <div className="flex gap-2" role="group" aria-label={t("theme")}>
          {THEMES.map((value) => (
            <Choice key={value} active={mounted && theme === value} onClick={() => setTheme(value)}>
              {t(value)}
            </Choice>
          ))}
        </div>
      </div>
    </section>
  );
}
