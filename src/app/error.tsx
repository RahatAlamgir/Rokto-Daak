"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useEffect } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";

/** Shown when something unexpected breaks while a page renders. The details go to the console only. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("app");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="mx-auto flex w-full max-w-[720px] flex-1 flex-col justify-center px-4 py-12">
      <EmptyState
        title={t("errorTitle")}
        text={t("errorText")}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" size="lg" onClick={reset}>
              {t("retry")}
            </Button>
            <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
              {t("goHome")}
            </Link>
          </div>
        }
      />
    </main>
  );
}
