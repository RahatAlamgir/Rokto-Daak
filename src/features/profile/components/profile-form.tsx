"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { BloodGroupPicker } from "@/components/shared/blood-group-picker";
import { FormField } from "@/components/shared/form-field";
import { FormSection } from "@/components/shared/form-section";
import { LocationSelect } from "@/components/shared/location-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { saveProfile } from "../actions";
import { profileSchema, type ProfileValues } from "../schemas";
import { AvatarUploader } from "./avatar-uploader";
import { DonorFields } from "./donor-fields";

interface ProfileFormProps {
  userId: string;
  avatarPath: string | null;
  avatarVersion?: string;
  defaults: ProfileValues;
}

export function ProfileForm({ userId, avatarPath, avatarVersion, defaults }: ProfileFormProps) {
  const t = useTranslations("profile");
  const te = useTranslations("errors");
  const [pending, startTransition] = useTransition();

  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: defaults });
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  const bio = useWatch({ control, name: "bio" }) ?? "";
  const fullName = useWatch({ control, name: "fullName" });
  const bloodGroup = useWatch({ control, name: "bloodGroup" });
  const district = useWatch({ control, name: "district" });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveProfile(values, false);
      if (result.ok) toast.success(t("saved"));
      else toast.error(te(result.error === "invalidInput" ? "invalidInput" : "generic"));
    });
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <FormSection title={t("photo")}>
        <AvatarUploader
          userId={userId}
          name={fullName}
          initialPath={avatarPath}
          initialVersion={avatarVersion}
        />
      </FormSection>

      <FormSection title={t("about")}>
        <FormField id="fullName" label={t("fullName")} error={errors.fullName && te(errors.fullName.message!)}>
          <Input id="fullName" autoComplete="name" {...register("fullName")} />
        </FormField>
        <FormField
          id="bio"
          label={`${t("bio")} (${t("optional")})`}
          hint={`${bio.length} / 300`}
          error={errors.bio && te(errors.bio.message!)}
        >
          <Textarea id="bio" rows={3} maxLength={300} className="text-base leading-[1.65]" {...register("bio")} />
        </FormField>
      </FormSection>

      <FormSection title={t("bloodGroup")}>
        <BloodGroupPicker
          label={t("bloodGroup")}
          value={bloodGroup}
          onChange={(g) => setValue("bloodGroup", g, { shouldDirty: true })}
        />
      </FormSection>

      <FormSection title={t("location")}>
        <LocationSelect
          district={district}
          onChange={(d) => setValue("district", d, { shouldValidate: Boolean(d), shouldDirty: true })}
          error={errors.district && te(errors.district.message!)}
        />
        <FormField
          id="upazila"
          label={`${t("upazila")} (${t("optional")})`}
          error={errors.upazila && te(errors.upazila.message!)}
        >
          <Input id="upazila" autoComplete="address-level2" {...register("upazila")} />
        </FormField>
      </FormSection>

      <FormSection title={t("donorInfo")}>
        <DonorFields form={form} />
      </FormSection>

      <div className="sticky bottom-[84px] z-30 -mx-4 border-t border-border bg-surface p-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <Button type="submit" size="lg" className="w-full md:w-auto md:min-w-48" disabled={pending}>
          {pending ? t("saving") : t("save")}
        </Button>
      </div>
    </form>
  );
}
