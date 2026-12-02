import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AppearanceCard } from "@/features/settings/components/appearance-card";
import { DeleteAccountCard } from "@/features/settings/components/delete-account-card";
import { PasswordCard } from "@/features/settings/components/password-card";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("settings");
  return { title: t("title") };
}

export default async function SettingsPage() {
  const t = await getTranslations("settings");

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-5">
      <h1 className="text-[26px] font-bold leading-[1.35]">{t("title")}</h1>
      <AppearanceCard />
      <PasswordCard />
      <DeleteAccountCard />
    </div>
  );
}
