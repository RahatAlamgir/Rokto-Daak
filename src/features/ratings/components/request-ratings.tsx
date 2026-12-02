import { getRatedResponseIds } from "../queries";
import { RateCard } from "./rate-card";

interface Target {
  responseId: string;
  other: { full_name: string; avatar_path: string | null; updated_at: string };
}

/** On the request page: one "Rate your experience" card per finished donation I took part in. */
export async function RequestRatings({ userId, targets }: { userId: string; targets: Target[] }) {
  if (targets.length === 0) return null;
  const rated = await getRatedResponseIds(
    userId,
    targets.map((t) => t.responseId),
  );

  return (
    <div className="flex flex-col gap-3">
      {targets.map((t) => (
        <RateCard key={t.responseId} responseId={t.responseId} other={t.other} rated={rated.has(t.responseId)} />
      ))}
    </div>
  );
}
