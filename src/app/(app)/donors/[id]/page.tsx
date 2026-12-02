import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Megaphone, Star } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { ReportButton } from "@/features/reports/components/report-button";
import { getCurrentUserId } from "@/features/profile/queries";
import { ReviewList } from "@/features/ratings/components/review-list";
import { getReviews } from "@/features/ratings/queries";
import { getPublicProfile } from "@/features/profile/queries";
import { isEligible, nextEligibleDate } from "@/lib/blood";
import { districtName } from "@/lib/data/bd-locations";
import type { Locale } from "@/i18n/config";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: PageProps<"/donors/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = UUID.test(id) ? await getPublicProfile(id) : null;
  return { title: profile?.full_name || undefined };
}

export default async function DonorProfilePage({ params }: PageProps<"/donors/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const profile = await getPublicProfile(id);
  if (!profile || !profile.is_onboarded) notFound();

  const reviews = await getReviews(profile.id);
  const viewerId = await getCurrentUserId();
  const t = await getTranslations("donor");
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;

  const last = profile.last_donated_at ? new Date(profile.last_donated_at) : null;
  const eligible = isEligible(last);
  const again = nextEligibleDate(last);

  let status: { label: string; tone: string };
  if (!profile.is_available) status = { label: t("notAvailable"), tone: "bg-surface-muted text-muted-foreground" };
  else if (!eligible && again)
    status = {
      label: t("eligibleAgain", { date: format.dateTime(again, { day: "numeric", month: "long" }) }),
      tone: "bg-warning-soft text-warning-soft-foreground",
    };
  else status = { label: t("available"), tone: "bg-success-soft text-success-soft-foreground" };

  const place = [profile.upazila, profile.district ? districtName(profile.district, locale) : null]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-6">
      <header className="flex flex-col items-center gap-4 rounded-xl border border-border bg-surface p-6 text-center sm:flex-row sm:text-left">
        <UserAvatar
          name={profile.full_name}
          path={profile.avatar_path}
          version={profile.updated_at}
          size={96}
          available={profile.is_available && eligible}
        />
        <div className="flex flex-1 flex-col items-center gap-2 sm:items-start">
          <h1 className="text-[26px] font-bold leading-[1.35]">{profile.full_name}</h1>
          {place ? <p className="text-base text-muted-foreground">{place}</p> : null}
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status.tone}`}>{status.label}</span>
        </div>
        {profile.blood_group ? <BloodGroupBadge group={profile.blood_group} size="L" /> : null}
      </header>

      <section className="grid grid-cols-3 gap-2">
        <Stat value={format.number(profile.donation_count)} label={t("donations")} />
        <Stat
          value={
            profile.rating_count > 0 ? (
              <span className="flex items-center justify-center gap-1">
                <Star className="size-5 fill-warning text-warning" aria-hidden="true" />
                {format.number(Number(profile.rating_avg), { maximumFractionDigits: 1 })}
              </span>
            ) : (
              t("newMember")
            )
          }
          label={t("ratings", { count: profile.rating_count })}
        />
        <Stat
          value={format.dateTime(new Date(profile.created_at), { month: "short", year: "numeric" })}
          label={t("memberSince")}
        />
      </section>

      {profile.bio ? (
        <section className="rounded-xl border border-border bg-surface p-5">
          <h2 className="mb-2 text-lg font-semibold">{t("about")}</h2>
          <p className="whitespace-pre-line text-base leading-[1.65]">{profile.bio}</p>
        </section>
      ) : null}

      <ReviewList reviews={reviews} />

      <Link
        href={`/requests/new?donor=${profile.id}`}
        className="flex h-13 items-center justify-center gap-2 rounded-md bg-primary text-lg font-bold text-primary-foreground hover:bg-primary-hover"
      >
        <Megaphone className="size-5" aria-hidden="true" />
        {t("sendRequest")}
      </Link>
      <p className="text-center text-sm text-muted-foreground">{t("phonePrivate")}</p>
      {viewerId && viewerId !== profile.id ? <ReportButton targetType="user" targetId={profile.id} /> : null}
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
