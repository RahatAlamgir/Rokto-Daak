"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

/** Rendered only when NEXT_PUBLIC_GOOGLE_AUTH=1 (set once Google is configured in Supabase). */
export function GoogleButton({ next }: { next?: string }) {
  const t = useTranslations("auth");
  const [pending, setPending] = useState(false);

  if (process.env.NEXT_PUBLIC_GOOGLE_AUTH !== "1") return null;

  async function signIn() {
    setPending(true);
    const callback = new URL("/auth/callback", window.location.origin);
    if (next) callback.searchParams.set("next", next);
    await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });
  }

  return (
    <>
      <Button type="button" variant="outline" className="w-full" disabled={pending} onClick={signIn}>
        {t("google")}
      </Button>
      <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-hidden="true">
        <span className="h-px flex-1 bg-border" />
        {t("or")}
        <span className="h-px flex-1 bg-border" />
      </div>
    </>
  );
}
