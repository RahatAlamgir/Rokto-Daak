import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Megaphone, ShieldCheck } from "lucide-react";
import { RequestCard } from "@/features/requests/components/request-card";
import { getCurrentUserId } from "@/features/profile/queries";
import { countOpenRequests, getUrgentRequests } from "@/features/requests/queries";

export default async function HomePage() {
  const t = await getTranslations("home");
  const [openCount, urgent, userId] = await Promise.all([countOpenRequests(), getUrgentRequests(6), getCurrentUserId()]);

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-5 rounded-xl bg-primary-soft p-5 md:p-12">
        <span className="flex w-fit items-center gap-2 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-badge-foreground">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          {t("openCalls", { count: openCount })}
        </span>
        <h1 className="text-[32px] font-bold leading-[1.3] md:text-5xl">{t("heading")}</h1>
        <p className="max-w-xl text-[17px] leading-7 text-muted-foreground md:text-lg">{t("subtitle")}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href="/requests/new"
            className="flex h-13 items-center justify-center gap-2 rounded-md bg-primary px-6 text-[17px] font-bold text-primary-foreground hover:bg-primary-hover"
          >
            <Megaphone className="size-[22px]" aria-hidden="true" />
            {t("ctaRequest")}
          </Link>
          <Link
            href="/requests"
            className="flex h-13 items-center justify-center rounded-md border-[1.5px] border-input bg-surface px-6 text-[17px] font-semibold"
          >
            {t("ctaDonate")}
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="urgent-heading">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="urgent-heading" className="text-[22px] font-semibold leading-[1.35] md:text-2xl">
            {t("urgentTitle")}
          </h2>
          <Link href="/requests" className="text-[15px] font-semibold text-primary">
            {t("seeAll")}
          </Link>
        </div>
        {urgent.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {urgent.map((request) => (
              <RequestCard key={request.id} request={request} currentUserId={userId} />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-surface p-6 text-center text-base text-muted-foreground">
            {t("noUrgent")}
          </p>
        )}
      </section>

      <section className="flex items-start gap-3 rounded-lg bg-warning-soft p-4 text-warning-soft-foreground">
        <ShieldCheck className="size-6 shrink-0" aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-bold">{t("safetyTitle")}</h2>
          <p className="text-sm leading-[22px]">{t("safetyText")}</p>
        </div>
      </section>
    </div>
  );
}
