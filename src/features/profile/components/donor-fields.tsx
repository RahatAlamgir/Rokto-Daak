"use client";

import { useTranslations } from "next-intl";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/shared/form-field";
import { PhoneInput } from "@/components/shared/phone-input";
import { ToggleSwitch } from "@/components/shared/toggle-switch";
import { FormAlert } from "@/components/shared/form-alert";
import { Input } from "@/components/ui/input";
import { ageFromBirthDate } from "@/lib/blood";
import { cn } from "@/lib/utils";
import type { ProfileValues } from "../schemas";

const GENDERS = ["male", "female", "other"] as const;
const today = () => new Date().toISOString().slice(0, 10);

/** Phone, gender, date of birth, last donation and availability. Used by onboarding and edit profile. */
export function DonorFields({ form }: { form: UseFormReturn<ProfileValues> }) {
  const t = useTranslations("profile");
  const te = useTranslations("errors");
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = form;

  const gender = useWatch({ control, name: "gender" });
  const lastDonatedAt = useWatch({ control, name: "lastDonatedAt" });
  const isAvailable = useWatch({ control, name: "isAvailable" });
  const dateOfBirth = useWatch({ control, name: "dateOfBirth" });
  const neverDonated = lastDonatedAt === "";
  // A guideline only: it never blocks saving. The blood bank makes the final call.
  const birth = dateOfBirth ? new Date(dateOfBirth) : null;
  const age = birth && !Number.isNaN(birth.getTime()) && birth.getFullYear() > 1900 ? ageFromBirthDate(birth) : null;
  const outsideAge = age !== null && (age < 18 || age > 60);

  return (
    <div className="flex flex-col gap-5">
      <FormField
        id="phone"
        label={t("phone")}
        hint={t("phoneHint")}
        error={errors.phone && te(errors.phone.message!)}
      >
        <PhoneInput
          id="phone"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
          {...register("phone")}
        />
      </FormField>

      <div className="flex flex-col gap-1.5">
        <span id="gender-label" className="text-[15px] font-semibold">
          {t("gender")} <span className="font-normal text-muted-foreground">({t("optional")})</span>
        </span>
        <div role="radiogroup" aria-labelledby="gender-label" className="grid grid-cols-3 gap-2">
          {GENDERS.map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={gender === g}
              onClick={() => setValue("gender", gender === g ? null : g, { shouldDirty: true })}
              className={cn(
                "h-12 rounded-sm border-2 text-base font-semibold transition-colors",
                gender === g
                  ? "border-primary bg-primary-soft text-badge-foreground"
                  : "border-input bg-surface hover:bg-surface-muted",
              )}
            >
              {t(`genders.${g}`)}
            </button>
          ))}
        </div>
      </div>

      <FormField
        id="dateOfBirth"
        label={`${t("dateOfBirth")} (${t("optional")})`}
        hint={t("dateOfBirthHint")}
        error={errors.dateOfBirth && te(errors.dateOfBirth.message!)}
      >
        <Input
          id="dateOfBirth"
          type="date"
          max={today()}
          aria-invalid={Boolean(errors.dateOfBirth)}
          {...register("dateOfBirth")}
        />
      </FormField>
      {outsideAge ? <FormAlert tone="warning">{t("ageWarning")}</FormAlert> : null}

      <div className="flex flex-col gap-2">
        <FormField
          id="lastDonatedAt"
          label={t("lastDonated")}
          error={errors.lastDonatedAt && te(errors.lastDonatedAt.message!)}
        >
          <Input
            id="lastDonatedAt"
            type="date"
            max={today()}
            disabled={neverDonated}
            aria-invalid={Boolean(errors.lastDonatedAt)}
            {...register("lastDonatedAt")}
          />
        </FormField>
        <label className="flex min-h-11 items-center gap-3 text-[15px]">
          <input
            type="checkbox"
            className="size-5 accent-primary"
            checked={neverDonated}
            onChange={(e) => setValue("lastDonatedAt", e.target.checked ? "" : today(), { shouldDirty: true })}
          />
          {t("neverDonated")}
        </label>
      </div>

      <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface p-4">
        <label htmlFor="isAvailable" className="flex flex-col gap-0.5">
          <span className="text-base font-semibold">{t("available")}</span>
          <span className="text-sm text-muted-foreground">{t("availableHint")}</span>
        </label>
        <ToggleSwitch
          id="isAvailable"
          label={t("available")}
          checked={isAvailable}
          onCheckedChange={(v) => setValue("isAvailable", v, { shouldDirty: true })}
        />
      </div>
    </div>
  );
}
