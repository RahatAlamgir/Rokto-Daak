import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return { title: t("resetTitle") };
}

export default async function ResetPasswordPage() {
  const t = await getTranslations("auth");
  const te = await getTranslations("errors");

  // The recovery link signs the user in through /auth/callback. No session means a bad or old link.
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    return (
      <AuthCard title={t("resetTitle")}>
        <p className="text-base text-muted-foreground">{te("linkExpired")}</p>
        <Link
          href="/forgot-password"
          className="flex h-13 items-center justify-center rounded-md bg-primary text-lg font-bold text-primary-foreground hover:bg-primary-hover"
        >
          {t("requestNewLink")}
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t("resetTitle")} subtitle={t("resetSubtitle")}>
      <ResetPasswordForm />
    </AuthCard>
  );
}
