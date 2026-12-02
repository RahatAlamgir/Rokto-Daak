import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Megaphone } from "lucide-react";
import { LogoMark } from "@/components/shared/logo";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { getUnreadCount } from "@/features/notifications/queries";
import { createClient } from "@/lib/supabase/server";
import { LanguageSwitch } from "./language-switch";
import { ThemeSwitch } from "./theme-switch";
import { UserMenu } from "./user-menu";

export async function TopNav() {
  const t = await getTranslations();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  const unread = userId ? await getUnreadCount() : 0;
  const email = typeof claims?.email === "string" ? claims.email : "";
  const fullName = typeof claims?.user_metadata?.full_name === "string" ? claims.user_metadata.full_name : "";
  // Only the photo is needed here (not the whole profile).
  const { data: me } = userId
    ? await supabase.from("profiles").select("avatar_path, updated_at").eq("id", userId).maybeSingle()
    : { data: null };

  const links = [
    { href: "/requests", label: t("nav.requests") },
    { href: "/donors", label: t("nav.donors") },
    { href: "/how-it-works", label: t("nav.howItWorks") },
  ];

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-2 md:px-6">
        <Link href="/" className="flex items-center gap-2 text-foreground">
          <LogoMark />
          <span className="flex flex-col leading-tight">
            <span className="text-xl font-bold">{t("brand.name")}</span>
            <span className="text-xs font-medium text-muted-foreground">
              {t("brand.latin")}
            </span>
          </span>
        </Link>

        <nav
          aria-label={t("nav.main")}
          className="hidden items-center gap-1 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-sm px-3.5 py-2.5 text-base font-medium text-foreground hover:bg-surface-muted"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageSwitch />
          <ThemeSwitch />
          {userId ? <NotificationBell userId={userId} unread={unread} /> : null}
          {claims ? (
            <UserMenu name={fullName} email={email} avatarPath={me?.avatar_path} avatarVersion={me?.updated_at} />
          ) : (
            <Link
              href="/login"
              className="flex h-11 items-center rounded-md px-3 text-base font-semibold hover:bg-surface-muted sm:px-4"
            >
              {t("nav.login")}
            </Link>
          )}
          <Link
            href="/requests/new"
            className="hidden h-11 items-center gap-2 rounded-md bg-primary px-5 text-base font-bold text-primary-foreground hover:bg-primary-hover md:flex"
          >
            <Megaphone className="size-5" aria-hidden="true" />
            {t("nav.request")}
          </Link>
        </div>
      </div>
    </header>
  );
}
