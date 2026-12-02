import Link from "next/link";
import { getTranslations } from "next-intl/server";

export async function Footer() {
  const t = await getTranslations();

  const links = [
    { href: "/about", label: t("footer.about") },
    { href: "/eligibility", label: t("footer.eligibility") },
    { href: "/privacy", label: t("footer.privacy") },
    { href: "/terms", label: t("footer.terms") },
  ];

  return (
    <footer className="border-t border-border bg-surface-muted">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex flex-col gap-0.5">
          <span className="text-lg font-bold">{t("brand.name")}</span>
          <span className="text-sm text-muted-foreground">
            {t("footer.free")}
          </span>
        </div>
        <nav aria-label={t("nav.footer")} className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[15px] text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
