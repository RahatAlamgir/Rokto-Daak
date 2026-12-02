"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Megaphone, Plus, User, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const t = useTranslations("nav");
  const pathname = usePathname();

  const item = (href: string, label: string, Icon: typeof Home) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-12 flex-col items-center justify-center gap-0.5 text-[13px]",
          active ? "font-bold text-primary" : "text-muted-foreground",
        )}
      >
        <Icon className="size-6" aria-hidden="true" />
        {label}
      </Link>
    );
  };

  return (
    <nav
      aria-label={t("main")}
      className="sticky bottom-0 z-40 grid grid-cols-5 items-end border-t border-border bg-surface px-1 pb-2.5 pt-1.5 md:hidden"
    >
      {item("/", t("home"), Home)}
      {item("/requests", t("requests"), Megaphone)}
      <Link
        href="/requests/new"
        className="flex flex-col items-center gap-1 text-[13px] font-bold text-foreground"
      >
        <span className="-mt-6 flex size-14 items-center justify-center rounded-full border-4 border-surface bg-primary text-primary-foreground shadow-md">
          <Plus className="size-7" strokeWidth={2.25} aria-hidden="true" />
        </span>
        {t("request")}
      </Link>
      {item("/donors", t("donors"), Users)}
      {item("/profile/edit", t("profile"), User)}
    </nav>
  );
}
