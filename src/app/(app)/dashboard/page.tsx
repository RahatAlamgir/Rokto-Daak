import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Search, Megaphone, Star } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvailabilityCard } from "@/features/dashboard/components/availability-card";
import { DonationRow } from "@/features/dashboard/components/donation-row";
import { NeedsRating } from "@/features/ratings/components/needs-rating";
import { getRatingTasks } from "@/features/ratings/queries";
import { getMyProfile } from "@/features/profile/queries";
import { RequestCard } from "@/features/requests/components/request-card";
import { getMyDonations, getMyRequests } from "@/features/responses/queries";
import { isEligible, nextEligibleDate } from "@/lib/blood";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard");
  return { title: t("title") };
}

export default async function DashboardPage() {
  const t = await getTranslations("dashboard");
  const format = await getFormatter();
  const me = await getMyProfile();
  if (!me) redirect("/login?next=/dashboard");
  const p = me.profile;

  const [requests, donations, ratingTasks] = await Promise.all([
    getMyRequests(me.userId),
    getMyDonations(me.userId),
    getRatingTasks(me.userId),
  ]);

  const openRequests = requests.filter((r) => r.status === "open");
  const pastRequests = requests.filter((r) => r.status !== "open");
  // An offer on a request that already closed (someone else helped, or it was cancelled) is no longer "to do".
  const isLive = (d: (typeof donations)[number]) => d.status === "accepted" && d.request?.status === "open";
  const accepted = donations.filter(isLive);
  const completed = donations.filter((d) => d.status === "donated");
  const other = donations.filter((d) => d.status !== "donated" && !isLive(d));

  const last = p.last_donated_at ? new Date(p.last_donated_at) : null;
  const eligibleFrom = !isEligible(last) ? nextEligibleDate(last)?.toISOString() ?? null : null;

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
      <header className="flex items-center gap-3">
        <UserAvatar name={p.full_name} path={p.avatar_path} version={p.updated_at} size={64} />
        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">{t("welcome")}</span>
          <h1 className="text-[26px] font-bold leading-[1.35]">{p.full_name}</h1>
        </div>
      </header>

      <AvailabilityCard isAvailable={p.is_available} eligibleFrom={eligibleFrom} hasBloodGroup={Boolean(p.blood_group)} />

      <section className="grid grid-cols-3 gap-2">
        <Stat label={t("statDonations")} value={format.number(p.donation_count)} />
        <Stat
          label={t("statRating")}
          value={
            p.rating_count > 0 ? (
              <span className="flex items-center justify-center gap-1">
                <Star className="size-5 fill-warning text-warning" aria-hidden="true" />
                {format.number(Number(p.rating_avg), { maximumFractionDigits: 1 })}
              </span>
            ) : (
              t("newMember")
            )
          }
        />
        <Stat label={t("statLives")} value={format.number(p.donation_count)} />
      </section>

      <NeedsRating tasks={ratingTasks} />

      <section className="grid gap-2 sm:grid-cols-2">
        <Link
          href="/requests/new"
          className="flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-lg font-bold text-primary-foreground hover:bg-primary-hover"
        >
          <Megaphone className="size-5" aria-hidden="true" />
          {t("requestBlood")}
        </Link>
        <Link
          href="/requests"
          className="flex h-13 items-center justify-center gap-2 rounded-md border-[1.5px] border-input bg-surface text-lg font-semibold hover:bg-surface-muted"
        >
          <Search className="size-5" aria-hidden="true" />
          {t("findRequests")}
        </Link>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="my-requests">
        <h2 id="my-requests" className="text-lg font-semibold">{t("myRequests")}</h2>
        <Tabs defaultValue="open">
          <TabsList className="h-12 w-full">
            <TabsTrigger value="open" className="text-[15px]">{t("tabOpen", { count: openRequests.length })}</TabsTrigger>
            <TabsTrigger value="past" className="text-[15px]">{t("tabPast", { count: pastRequests.length })}</TabsTrigger>
          </TabsList>
          <TabsContent value="open" className="flex flex-col gap-3 pt-3">
            {openRequests.length ? openRequests.map((r) => <RequestCard key={r.id} request={r} currentUserId={me.userId} />) : <Empty text={t("noOpenRequests")} />}
          </TabsContent>
          <TabsContent value="past" className="flex flex-col gap-3 pt-3">
            {pastRequests.length ? pastRequests.map((r) => <RequestCard key={r.id} request={r} currentUserId={me.userId} />) : <Empty text={t("noPastRequests")} />}
          </TabsContent>
        </Tabs>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="my-donations">
        <h2 id="my-donations" className="text-lg font-semibold">{t("myDonations")}</h2>
        <Tabs defaultValue="accepted">
          <TabsList className="h-12 w-full">
            <TabsTrigger value="accepted" className="text-[15px]">{t("tabAccepted", { count: accepted.length })}</TabsTrigger>
            <TabsTrigger value="completed" className="text-[15px]">{t("tabCompleted", { count: completed.length })}</TabsTrigger>
            <TabsTrigger value="other" className="text-[15px]">{t("tabOther", { count: other.length })}</TabsTrigger>
          </TabsList>
          <TabsContent value="accepted" className="flex flex-col gap-2 pt-3">
            {accepted.length ? accepted.map((d) => <DonationRow key={d.id} donation={d} />) : <Empty text={t("noDonations")} />}
          </TabsContent>
          <TabsContent value="completed" className="flex flex-col gap-2 pt-3">
            {completed.length ? completed.map((d) => <DonationRow key={d.id} donation={d} />) : <Empty text={t("noDonations")} />}
          </TabsContent>
          <TabsContent value="other" className="flex flex-col gap-2 pt-3">
            {other.length ? other.map((d) => <DonationRow key={d.id} donation={d} />) : <Empty text={t("noDonations")} />}
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-lg border border-border bg-surface p-3 text-center">
      <span className="text-xl font-bold">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-center text-base text-muted-foreground">
      {text}
    </p>
  );
}
