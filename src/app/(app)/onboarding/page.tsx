import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getMyProfile } from "@/features/profile/queries";
import { OnboardingWizard } from "@/features/profile/components/onboarding-wizard";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("onboarding");
  return { title: t("title") };
}

export default async function OnboardingPage() {
  const me = await getMyProfile();
  if (!me) redirect("/login?next=/onboarding");
  if (me.profile.is_onboarded) redirect("/dashboard");

  return (
    <OnboardingWizard
      userId={me.userId}
      initial={{
        fullName: me.profile.full_name,
        avatarPath: me.profile.avatar_path,
        avatarVersion: me.profile.updated_at,
      }}
    />
  );
}
