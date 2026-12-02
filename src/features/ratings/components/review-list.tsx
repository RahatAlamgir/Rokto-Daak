import { getFormatter, getTranslations } from "next-intl/server";
import { RatingStars } from "@/components/shared/rating-stars";
import { UserAvatar } from "@/components/shared/user-avatar";
import type { Review } from "../queries";

/** The latest reviews on a profile. */
export async function ReviewList({ reviews }: { reviews: Review[] }) {
  const t = await getTranslations("ratings");
  const format = await getFormatter();

  return (
    <section aria-labelledby="reviews-heading" className="flex flex-col gap-3">
      <h2 id="reviews-heading" className="text-lg font-semibold">
        {t("reviews")}
      </h2>
      {reviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-center text-base text-muted-foreground">
          {t("noReviews")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-center gap-3">
                {r.rater ? (
                  <UserAvatar name={r.rater.full_name} path={r.rater.avatar_path} version={r.rater.updated_at} size={40} />
                ) : null}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[15px] font-semibold">{r.rater?.full_name ?? t("someone")}</span>
                  <span className="text-sm text-muted-foreground">
                    {format.dateTime(new Date(r.created_at), { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <span className="flex items-center" role="img" aria-label={t("starsLabel", { count: r.stars })}>
                  <RatingStars value={r.stars} />
                </span>
              </div>
              {r.comment ? <p className="whitespace-pre-line text-[15px] leading-6">{r.comment}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
