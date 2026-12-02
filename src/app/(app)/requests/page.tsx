import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { RequestCard } from "@/features/requests/components/request-card";
import { LoadMoreRequests } from "@/features/requests/components/load-more-requests";
import { RequestFilters } from "@/features/requests/components/request-filters";
import { getMyProfile } from "@/features/profile/queries";
import { getFeedPage } from "@/features/requests/queries";
import { isBloodGroup } from "@/lib/blood";
import { findDistrict } from "@/lib/data/bd-locations";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requests");
  return { title: t("title"), description: t("subtitle") };
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

type Params = Awaited<PageProps<"/requests">["searchParams"]>;

export default async function RequestsPage({ searchParams }: PageProps<"/requests">) {
  const t = await getTranslations("requests");
  const params = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      {/* The heading is plain text, so it is sent at once. Only the part that needs the database waits. */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("title")}</h1>
          <p className="text-base text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Link
          href="/requests/new"
          className="hidden h-11 items-center rounded-md bg-primary px-5 text-base font-bold text-primary-foreground hover:bg-primary-hover md:flex"
        >
          {t("create")}
        </Link>
      </header>

      <Suspense
        key={JSON.stringify(params)}
        fallback={
          <div className="flex flex-col gap-4" aria-hidden="true">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Skeleton className="h-44 rounded-xl" />
              <Skeleton className="h-44 rounded-xl" />
              <Skeleton className="h-44 rounded-xl" />
            </div>
          </div>
        }
      >
        <Feed params={params} />
      </Suspense>
    </div>
  );
}

async function Feed({ params }: { params: Params }) {
  const t = await getTranslations("requests");
  const me = await getMyProfile();

  // Read filters from the URL, ignoring anything invalid.
  const groupParam = first(params.group) ?? "";
  const districtParam = first(params.district) ?? "";
  const myGroup = me?.profile.blood_group ?? null;
  const canUseDonateFilter = Boolean(myGroup);
  const filters = {
    group: isBloodGroup(groupParam) ? groupParam : null,
    district: findDistrict(districtParam) ? districtParam : "",
    canDonate: canUseDonateFilter && first(params.can) === "1",
  };

  const { items, hasMore } = await getFeedPage({ ...filters, page: 0 }, myGroup);

  return (
    <>
      <RequestFilters
        group={filters.group}
        district={filters.district}
        canDonate={filters.canDonate}
        canUseDonateFilter={canUseDonateFilter}
      />

      {items.length === 0 ? (
        <EmptyState
          title={t("emptyTitle")}
          text={t("emptyText")}
          action={
            <Link href="/requests/new" className="flex h-11 items-center rounded-md bg-primary px-5 font-bold text-primary-foreground hover:bg-primary-hover">
              {t("create")}
            </Link>
          }
        />
      ) : (
        // `key` resets the "load more" state whenever the filters change.
        <div key={`${filters.group}-${filters.district}-${filters.canDonate}`} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((request) => (
            <RequestCard key={request.id} request={request} currentUserId={me?.userId} />
          ))}
          <LoadMoreRequests filters={filters} initialHasMore={hasMore} currentUserId={me?.userId} />
        </div>
      )}
    </>
  );
}
