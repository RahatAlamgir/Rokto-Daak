import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("app");

  return (
    <main id="main" className="mx-auto flex w-full max-w-[720px] flex-1 flex-col justify-center px-4 py-12">
      <EmptyState
        title={t("notFoundTitle")}
        text={t("notFoundText")}
        action={
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            {t("goHome")}
          </Link>
        }
      />
    </main>
  );
}
