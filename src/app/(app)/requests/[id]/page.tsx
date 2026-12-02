import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, Clock, MapPin, MessageSquare, ShieldCheck, Star } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { FormAlert } from "@/components/shared/form-alert";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { UrgencyChip } from "@/components/shared/urgency-chip";
import { UserAvatar } from "@/components/shared/user-avatar";
import { getMyProfile } from "@/features/profile/queries";
import { OwnerActions } from "@/features/requests/components/owner-actions";
import { DonatePanel } from "@/features/responses/components/donate-panel";
import { OwnerResponses } from "@/features/responses/components/owner-responses";
import { getDonateState } from "@/features/responses/donate-state";
import { getContacts, getMyResponse, getResponsesForOwner } from "@/features/responses/queries";
import { ShareBar } from "@/features/requests/components/share-bar";
import { getRequest } from "@/features/requests/queries";
import { ReportButton } from "@/features/reports/components/report-button";
import { RequestRatings } from "@/features/ratings/components/request-ratings";
import { displayBloodGroup } from "@/lib/blood";
import { districtName } from "@/lib/data/bd-locations";
import type { Locale } from "@/i18n/config";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Link previews: shown when someone shares the URL on Facebook, WhatsApp or Messenger. */
export async function generateMetadata({ params }: PageProps<"/requests/[id]">): Promise<Metadata> {
  const { id } = await params;
  if (!UUID.test(id)) return {};
  const request = await getRequest(id);
  if (!request) return {};

  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const title = t("requests.ogTitle", {
    urgency: t(`urgency.${request.urgency}`),
    group: displayBloodGroup(request.blood_group),
    hospital: request.hospital_name,
  });
  const description = t("requests.ogDescription", {
    district: districtName(request.district, locale),
    count: request.units_needed,
  });

  return { title, description, openGraph: { title, description, type: "article" }, twitter: { card: "summary", title, description } };
}

export default async function RequestDetailPage({ params, searchParams }: PageProps<"/requests/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  if (!UUID.test(id)) notFound();

  const request = await getRequest(id);
  if (!request) notFound();

  const t = await getTranslations();
  const format = await getFormatter();
  const locale = (await getLocale()) as Locale;
  const me = await getMyProfile();

  const isOwner = me?.userId === request.requester_id;
  const isOpen = request.status === "open";

  // What this visitor may do, and (only when allowed) the phone numbers they may see.
  const myResponse = me && !isOwner ? await getMyResponse(request.id, me.userId) : null;
  const donateState = getDonateState({
    userId: me?.userId ?? null,
    request,
    profile: me?.profile ?? null,
    hasPhone: Boolean(me?.phone),
    myResponseStatus: myResponse?.status ?? null,
  });
  const contacts = isOwner || donateState.kind === "responded" ? await getContacts(request.id) : [];
  const requesterContact = contacts.find((c) => c.contact_role === "requester");
  const donorPhones = Object.fromEntries(
    contacts.filter((c) => c.contact_role === "donor").map((c) => [c.user_id, c.phone]),
  );
  const responses = isOwner ? await getResponsesForOwner(request.id) : [];
  // Finished donations I can rate: the owner rates each donor, a donor rates the requester.
  const ratingTargets = !me
    ? []
    : isOwner
      ? responses.filter((r) => r.status === "donated" && r.donor).map((r) => ({ responseId: r.id, other: r.donor! }))
      : myResponse?.status === "donated" && request.requester
        ? [{ responseId: myResponse.id, other: request.requester }]
        : [];
  const neededBy = new Date(request.needed_by);
  const left = Math.max(request.units_needed - request.units_fulfilled, 0);
  const progress = Math.min(100, Math.round((request.units_fulfilled / request.units_needed) * 100));
  const place = [request.upazila, districtName(request.district, locale)].filter(Boolean).join(", ");
  const requester = request.requester;
  const shareText = t("requests.ogTitle", {
    urgency: t(`urgency.${request.urgency}`),
    group: displayBloodGroup(request.blood_group),
    hospital: request.hospital_name,
  });

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5">
      {query.new === "1" && isOwner ? (
        <FormAlert tone="success">{t("requestDetail.published")}</FormAlert>
      ) : null}
      {!isOpen ? <FormAlert tone="error">{t(`requestDetail.status.${request.status}`)}</FormAlert> : null}
      {request.target ? (
        <FormAlert tone="success">
          {me?.userId === request.target.id
            ? t("requestDetail.sentToYou")
            : t("requestDetail.sentTo", { name: request.target.full_name })}
        </FormAlert>
      ) : null}

      <h1 className="sr-only">{shareText}</h1>
      <section className="flex flex-col items-center gap-3 rounded-xl border border-border bg-surface p-6 text-center">
        <UrgencyChip urgency={request.urgency} className="text-sm" />
        <BloodGroupBadge group={request.blood_group} size="L" />
        <p className="text-[15px] text-muted-foreground">{t("requestDetail.bloodGroup")}</p>
        <p className="flex items-center gap-2 text-xl font-bold">
          <Clock className="size-5" aria-hidden="true" />
          {format.dateTime(neededBy, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
        </p>
        {isOpen ? (
          <p className="text-[15px] text-muted-foreground">{t("requests.neededBy", { when: format.relativeTime(neededBy) })}</p>
        ) : null}

        <div className="mt-2 flex w-full flex-col gap-2">
          <div className="flex justify-between text-[15px]">
            <span className="font-semibold">{t("requests.bags", { count: left })}</span>
            <span className="text-muted-foreground">
              {request.accepted_count > 0 ? t("requests.accepted", { count: request.accepted_count }) : t("requests.noneAccepted")}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={request.units_needed}
            aria-valuenow={request.units_fulfilled}
            aria-label={t("requestDetail.progress", { done: request.units_fulfilled, total: request.units_needed })}
            className="h-2 overflow-hidden rounded-full bg-surface-muted"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </section>

      <DonatePanel
        requestId={request.id}
        state={donateState}
        responseId={myResponse?.id}
        requester={
          requesterContact
            ? { name: requesterContact.full_name, phone: requesterContact.phone, altPhone: requesterContact.alt_phone }
            : undefined
        }
      />

      {me ? <RequestRatings userId={me.userId} targets={ratingTargets} /> : null}

      <section className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
        <Row icon={<Building2 className="size-5" aria-hidden="true" />} label={t("requestDetail.hospital")}>
          <span className="text-base font-semibold">{request.hospital_name}</span>
          {request.hospital_address ? <span className="text-[15px]">{request.hospital_address}</span> : null}
        </Row>
        <Row icon={<MapPin className="size-5" aria-hidden="true" />} label={t("requestDetail.area")}>
          <span className="text-base font-semibold">{place}</span>
        </Row>
        <Row icon={<MessageSquare className="size-5" aria-hidden="true" />} label={t("requestDetail.patient")}>
          <span className="text-base font-semibold">{request.patient_name}</span>
          {request.patient_condition ? <span className="text-[15px]">{request.patient_condition}</span> : null}
          {request.note ? <span className="whitespace-pre-line text-[15px] leading-[1.65]">{request.note}</span> : null}
        </Row>
      </section>

      {requester ? (
        <Link
          href={`/donors/${requester.id}`}
          className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 hover:border-input"
        >
          <UserAvatar name={requester.full_name} path={requester.avatar_path} version={requester.updated_at} size={40} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-base font-semibold">{requester.full_name}</span>
            <span className="text-sm text-muted-foreground">{t("requestDetail.requester")}</span>
          </span>
          {requester.rating_count > 0 ? (
            <span className="flex items-center gap-1 text-[15px] font-semibold">
              <Star className="size-4 fill-warning text-warning" aria-hidden="true" />
              {format.number(Number(requester.rating_avg), { maximumFractionDigits: 1 })}
            </span>
          ) : null}
        </Link>
      ) : null}

      {isOwner ? <OwnerResponses requestId={request.id} responses={responses} phones={donorPhones} /> : null}

      {isOwner && isOpen ? <OwnerActions requestId={request.id} /> : null}

      {isOpen ? <ShareBar path={`/requests/${request.id}`} text={shareText} /> : null}

      {me && !isOwner ? <ReportButton targetType="request" targetId={request.id} /> : null}

      <section className="flex items-start gap-3 rounded-lg bg-warning-soft p-4 text-warning-soft-foreground">
        <ShieldCheck className="size-6 shrink-0" aria-hidden="true" />
        <p className="text-[15px] font-semibold leading-6">{t("home.safetyTitle")}</p>
      </section>
    </div>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-4">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        {children}
      </div>
    </div>
  );
}
