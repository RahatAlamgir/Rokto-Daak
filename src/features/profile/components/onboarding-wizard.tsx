"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { BloodGroupPicker } from "@/components/shared/blood-group-picker";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { LocationSelect } from "@/components/shared/location-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { saveProfile } from "../actions";
import { ONBOARDING_STEP_FIELDS, profileSchema, type ProfileValues } from "../schemas";
import { AvatarUploader } from "./avatar-uploader";
import { DonorFields } from "./donor-fields";

interface OnboardingWizardProps {
  userId: string;
  initial: { fullName: string; avatarPath: string | null; avatarVersion?: string };
}

type Step = 1 | 2 | 3;

export function OnboardingWizard({ userId, initial }: OnboardingWizardProps) {
  const t = useTranslations("onboarding");
  const te = useTranslations("errors");
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [unknownGroup, setUnknownGroup] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: initial.fullName,
      bloodGroup: null,
      district: "",
      upazila: "",
      phone: "",
      gender: null,
      dateOfBirth: "",
      lastDonatedAt: "",
      isAvailable: true,
      bio: "",
    },
  });
  const {
    register,
    control,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = form;

  const bloodGroup = useWatch({ control, name: "bloodGroup" });
  const district = useWatch({ control, name: "district" });
  const fullName = useWatch({ control, name: "fullName" });
  const canContinueStep1 = bloodGroup !== null || unknownGroup;

  async function next() {
    const valid = await trigger([...ONBOARDING_STEP_FIELDS[step]]);
    if (valid && step < 3) setStep((step + 1) as Step);
  }

  const finish = handleSubmit((values) => {
    setError(null);
    startTransition(async () => {
      const result = await saveProfile(values, true);
      if (!result.ok) return setError(te(result.error === "invalidInput" ? "invalidInput" : "generic"));
      toast.success(t("welcome"));
      router.replace("/dashboard");
      router.refresh();
    });
  });

  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
          <span>{t("stepOf", { step, total: 3 })}</span>
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={3}
          aria-valuenow={step}
          aria-label={t("stepOf", { step, total: 3 })}
          className="h-2 overflow-hidden rounded-full bg-surface-muted"
        >
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / 3) * 100}%` }} />
        </div>
      </div>

      <form method="post" onSubmit={finish} noValidate className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-5 sm:p-8">
        {step === 1 ? (
          <section className="flex flex-col gap-5">
            <header className="flex flex-col gap-1.5">
              <h1 className="text-[26px] font-bold leading-[1.35]">{t("bloodTitle")}</h1>
              <p className="text-base text-muted-foreground">{t("bloodSubtitle")}</p>
            </header>
            <BloodGroupPicker
              label={t("bloodTitle")}
              value={bloodGroup}
              onChange={(g) => {
                setUnknownGroup(false);
                setValue("bloodGroup", g, { shouldDirty: true });
              }}
            />
            <button
              type="button"
              onClick={() => {
                setUnknownGroup(true);
                setValue("bloodGroup", null, { shouldDirty: true });
              }}
              className="w-fit text-[15px] font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t("dontKnow")}
            </button>
            {unknownGroup ? <FormAlert tone="success">{t("dontKnowInfo")}</FormAlert> : null}
          </section>
        ) : null}

        {step === 2 ? (
          <section className="flex flex-col gap-5">
            <header className="flex flex-col gap-1.5">
              <h1 className="text-[26px] font-bold leading-[1.35]">{t("locationTitle")}</h1>
              <p className="text-base text-muted-foreground">{t("locationSubtitle")}</p>
            </header>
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
          </section>
        ) : null}

        {step === 3 ? (
          <section className="flex flex-col gap-5">
            <header className="flex flex-col gap-1.5">
              <h1 className="text-[26px] font-bold leading-[1.35]">{t("contactTitle")}</h1>
              <p className="text-base text-muted-foreground">{t("contactSubtitle")}</p>
            </header>

            <AvatarUploader
              userId={userId}
              name={fullName}
              initialPath={initial.avatarPath}
              initialVersion={initial.avatarVersion}
            />

            <FormField id="fullName" label={t("fullName")} error={errors.fullName && te(errors.fullName.message!)}>
              <Input id="fullName" autoComplete="name" {...register("fullName")} />
            </FormField>

            <DonorFields form={form} />
            {error ? <FormAlert tone="error">{error}</FormAlert> : null}
          </section>
        ) : null}

        <div className="flex gap-3">
          {step > 1 ? (
            <Button key="back" type="button" variant="outline" size="lg" onClick={() => setStep((step - 1) as Step)} disabled={pending}>
              <ArrowLeft aria-hidden="true" />
              {t("back")}
            </Button>
          ) : null}
          {step < 3 ? (
            <Button key="next" type="button" size="lg" className="flex-1" disabled={step === 1 && !canContinueStep1} onClick={next}>
              {t("next")}
              <ArrowRight aria-hidden="true" />
            </Button>
          ) : (
            <Button key="finish" type="submit" size="lg" className="flex-1" disabled={pending}>
              {pending ? t("finishing") : t("finish")}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
