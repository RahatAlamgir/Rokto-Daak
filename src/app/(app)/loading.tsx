import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a logged-in page loads. It looks like a page title and a few cards. */
export default function Loading() {
  const t = useTranslations("app");

  return (
    <div role="status" aria-live="polite" className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </div>
  );
}
