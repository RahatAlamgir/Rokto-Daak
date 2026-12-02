import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export const STATIC_PAGES = ["howItWorks", "eligibility", "about", "privacy", "terms"] as const;
export type StaticPageKey = (typeof STATIC_PAGES)[number];

interface Section {
  title: string;
  body: string;
}

export async function staticPageMetadata(key: StaticPageKey): Promise<Metadata> {
  const t = await getTranslations(`pages.${key}`);
  return { title: t("title"), description: t("intro") };
}

/** Plain text page: a title, an intro and a list of titled paragraphs. All text comes from messages/*.json. */
export async function StaticPage({ pageKey }: { pageKey: StaticPageKey }) {
  const t = await getTranslations(`pages.${pageKey}`);
  const tp = await getTranslations("pages");
  const sections = t.raw("sections") as Section[];
  const showDate = pageKey === "privacy" || pageKey === "terms";

  return (
    <article className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-[28px] font-bold leading-[1.35] md:text-[34px]">{t("title")}</h1>
        <p className="text-lg leading-[1.65] text-muted-foreground">{t("intro")}</p>
        {showDate ? <p className="text-sm text-muted-foreground">{tp("updated")}</p> : null}
      </header>

      {sections.map((section) => (
        <section key={section.title} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <p className="text-base leading-[1.7]">{section.body}</p>
        </section>
      ))}
    </article>
  );
}
