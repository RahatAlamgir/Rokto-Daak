import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ProfileForm } from "@/features/profile/components/profile-form";
import { getMyProfile } from "@/features/profile/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("profile");
  return { title: t("editTitle") };
}

export default async function EditProfilePage() {
  const t = await getTranslations("profile");
  const me = await getMyProfile();
  if (!me) redirect("/login?next=/profile/edit");
  const p = me.profile;

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6">
      <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("editTitle")}</h1>
      <ProfileForm
        userId={me.userId}
        avatarPath={p.avatar_path}
        avatarVersion={p.updated_at}
        defaults={{
          fullName: p.full_name,
          bloodGroup: p.blood_group,
          district: p.district ?? "",
          upazila: p.upazila ?? "",
          phone: me.phone,
          gender: p.gender,
          dateOfBirth: me.dateOfBirth,
          lastDonatedAt: p.last_donated_at ?? "",
          isAvailable: p.is_available,
          bio: p.bio ?? "",
        }}
      />
    </div>
  );
}
