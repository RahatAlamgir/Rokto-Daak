"use client";

import { Copy, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ShareBarProps {
  /** Path of the page to share, e.g. /requests/abc. */
  path: string;
  /** Message people see, e.g. "Urgent O+ blood needed: ...". */
  text: string;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function ShareBar({ path, text }: ShareBarProps) {
  const t = useTranslations("share");
  const url = `${SITE_URL}${path}`;
  const enc = encodeURIComponent;

  const targets = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${text} ${url}`)}` },
    { label: "Messenger", href: `fb-messenger://share/?link=${enc(url)}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  }

  return (
    <section aria-label={t("title")} className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-base font-semibold">
        <Share2 className="size-5" aria-hidden="true" />
        {t("title")}
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {targets.map((target) => (
          <a
            key={target.label}
            href={target.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center justify-center rounded-md border border-border bg-surface text-[15px] font-semibold hover:bg-surface-muted"
          >
            {target.label}
          </a>
        ))}
        <Button type="button" variant="outline" className="h-12" onClick={copy}>
          <Copy aria-hidden="true" />
          {t("copy")}
        </Button>
      </div>
    </section>
  );
}
