import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { DonorCard } from "@/features/donors/components/donor-card";
import { DONORS_PAGE_SIZE, searchDonors } from "@/features/donors/queries";
import { getMyProfile } from "@/features/profile/queries";
import { BLOOD_GROUPS, displayBloodGroup, isBloodGroup } from "@/lib/blood";
import { DISTRICTS, findDistrict } from "@/lib/data/bd-locations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("donors");
  return { title: t("title") };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const SELECT =
  "h-12 w-full rounded-sm border border-input bg-surface px-3 text-base focus-visible:border-ring";

export default async function DonorsPage({ searchParams }: PageProps<"/donors">) {
  const t = await getTranslations("donors");
  const locale = await getLocale();
  const me = await getMyProfile();
  if (!me) redirect("/login?next=/donors");

  const params = await searchParams;
  const groupParam = first(params.group) ?? "";
  const group = isBloodGroup(groupParam) ? groupParam : null;
  const districtParam = first(params.district);
  // The district defaults to the searcher's own.
  const district = findDistrict(districtParam ?? "") ? (districtParam as string) : districtParam === undefined ? (me.profile.district ?? "") : "";
  // The form sends compat=0 (hidden) and compat=1 (checkbox, only when ticked). No params: on.
  const compatValues = [params.compat].flat().filter((v): v is string => typeof v === "string");
  const compatible = compatValues.length === 0 ? true : compatValues.includes("1");
  const page = Math.min(Math.max(Number(first(params.page)) || 1, 1), 10);

  const searched = Boolean(group && district && findDistrict(district));
  const result =
    searched && group
      ? await searchDonors({ group, district, compatible, excludeId: me.userId, limit: page * DONORS_PAGE_SIZE })
      : null;

  const nextHref = (() => {
    const q = new URLSearchParams({ group: group ?? "", district, compat: compatible ? "1" : "0", page: String(page + 1) });
    return `/donors?${q.toString()}`;
  })();

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("title")}</h1>
        <p className="text-base text-muted-foreground">{t("subtitle")}</p>
      </header>

      <form method="get" action="/donors" className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 md:flex-row md:flex-wrap md:items-end">
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold md:w-48">
          {t("patientGroup")}
          <select name="group" defaultValue={group ?? ""} required className={SELECT}>
            <option value="">{t("selectGroup")}</option>
            {BLOOD_GROUPS.map((g) => (
              <option key={g} value={g}>
                {displayBloodGroup(g)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-[15px] font-semibold md:w-64">
          {t("district")}
          <select name="district" defaultValue={district} required className={SELECT}>
            <option value="">{t("selectDistrict")}</option>
            {DISTRICTS.map((d) => (
              <option key={d.key} value={d.key}>
                {locale === "bn" ? d.bn : d.key}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-h-12 items-center gap-3 text-[15px]">
          <input type="hidden" name="compat" value="0" />
          <input type="checkbox" name="compat" value="1" defaultChecked={compatible} className="size-5 accent-primary" />
          {t("includeCompatible")}
        </label>

        <button
          type="submit"
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-6 text-base font-bold text-primary-foreground hover:bg-primary-hover md:ml-auto"
        >
          <Search className="size-5" aria-hidden="true" />
          {t("search")}
        </button>
      </form>

      {!result ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-base text-muted-foreground">
          {t("prompt")}
        </p>
      ) : result.items.length === 0 ? (
        <EmptyState title={t("emptyTitle")} text={t("emptyText")} />
      ) : (
        <>
          <p className="text-sm text-muted-foreground" role="status">
            {t("found", { count: result.items.length })}
          </p>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {result.items.map((donor) => (
              <DonorCard key={donor.id} donor={donor} patientGroup={group!} />
            ))}
          </div>
          {result.hasMore ? (
            <Link
              href={nextHref}
              scroll={false}
              className="mx-auto flex h-13 w-full items-center justify-center rounded-md border-[1.5px] border-input bg-surface text-lg font-semibold hover:bg-surface-muted sm:w-auto sm:min-w-56"
            >
              {t("loadMore")}
            </Link>
          ) : null}
        </>
      )}
    </div>
  );
}
