import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FormAlert } from "@/components/shared/form-alert";
import { RequestForm } from "@/features/requests/components/request-form";
import { getMyProfile } from "@/features/profile/queries";
import { getOwnRequestContact, getRequest } from "@/features/requests/queries";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("requestForm");
  return { title: t("editTitle") };
}

export default async function EditRequestPage({ params }: PageProps<"/requests/[id]/edit">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const t = await getTranslations("requestForm");
  const te = await getTranslations("errors");
  const me = await getMyProfile();
  if (!me) redirect(`/login?next=/requests/${id}/edit`);

  const request = await getRequest(id);
  // Only the owner may edit. Everyone else sees "not found".
  if (!request || request.requester_id !== me.userId) notFound();
  const contact = await getOwnRequestContact(id);

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6">
      <h1 className="text-[26px] font-bold leading-[1.35] md:text-[32px]">{t("editTitle")}</h1>
      {request.status !== "open" ? (
        <FormAlert tone="error">{te("notEditable")}</FormAlert>
      ) : (
        <RequestForm
          requestId={id}
          defaults={{
            patientName: request.patient_name,
            patientCondition: request.patient_condition ?? "",
            bloodGroup: request.blood_group,
            unitsNeeded: request.units_needed,
            urgency: request.urgency,
            neededBy: request.needed_by,
            hospitalName: request.hospital_name,
            hospitalAddress: request.hospital_address ?? "",
            district: request.district,
            upazila: request.upazila ?? "",
            phone: contact?.phone ?? me.phone,
            altPhone: contact?.alt_phone ?? "",
            note: request.note ?? "",
          }}
        />
      )}
    </div>
  );
}
