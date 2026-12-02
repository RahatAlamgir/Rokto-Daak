import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { RequestForm } from "@/features/requests/components/request-form";
import { getMyProfile, getPublicProfile } from "@/features/profile/queries";
import { isBloodGroup } from "@/lib/blood";
import { countMyOpenRequests } from "@/features/requests/queries";
import { MAX_OPEN_REQUESTS } from "@/features/requests/schemas";
import { FormAlert } from "@/components/shared/form-alert";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requestForm");
  return { title: t("createTitle") };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function NewRequestPage({ searchParams }: PageProps<"/requests/new">) {
  const t = await getTranslations("requestForm");
  const te = await getTranslations("errors");
  const me = await getMyProfile();
  if (!me) redirect("/login?next=/requests/new");

  const openCount = await countMyOpenRequests(me.userId);

  // "?donor=<id>&group=O+" comes from donor search and makes this a direct request.
  const params = await searchParams;
  const donorId = first(params.donor) ?? "";
  const groupParam = first(params.group) ?? "";
  const targetProfile = UUID.test(donorId) && donorId !== me.userId ? await getPublicProfile(donorId) : null;
  const target = targetProfile?.is_onboarded ? { id: targetProfile.id, name: targetProfile.full_name } : undefined;

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6">
      <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("createTitle")}</h1>
      {openCount >= MAX_OPEN_REQUESTS ? (
        <FormAlert tone="error">{te("tooManyOpen")}</FormAlert>
      ) : (
        <RequestForm
          target={target}
          defaults={{
            patientName: "",
            patientCondition: "",
            bloodGroup: isBloodGroup(groupParam) ? groupParam : null,
            unitsNeeded: 1,
            urgency: "urgent",
            neededBy: "",
            hospitalName: "",
            hospitalAddress: "",
            district: me.profile.district ?? "",
            upazila: "",
            phone: me.phone,
            altPhone: "",
            note: "",
          }}
        />
      )}
    </div>
  );
}
