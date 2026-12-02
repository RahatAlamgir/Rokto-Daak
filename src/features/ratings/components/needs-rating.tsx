import { getTranslations } from "next-intl/server";
import type { RatingTask } from "../queries";
import { RateCard } from "./rate-card";

/** Dashboard list of finished donations that still wait for my rating. Hidden when empty. */
export async function NeedsRating({ tasks }: { tasks: RatingTask[] }) {
  const t = await getTranslations("ratings");
  if (tasks.length === 0) return null;

  return (
    <section aria-labelledby="needs-rating" className="flex flex-col gap-3">
      <h2 id="needs-rating" className="text-lg font-semibold">
        {t("needsRating", { count: tasks.length })}
      </h2>
      <ul className="flex flex-col gap-3">
        {tasks.map((task) => (
          <li key={task.responseId} className="flex flex-col gap-1">
            <span className="px-1 text-sm text-muted-foreground">{task.hospital}</span>
            <RateCard responseId={task.responseId} other={task.other} />
          </li>
        ))}
      </ul>
    </section>
  );
}
