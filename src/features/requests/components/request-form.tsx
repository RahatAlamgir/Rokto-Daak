"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Megaphone, Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { BloodGroupBadge } from "@/components/shared/blood-group-badge";
import { BloodGroupPicker } from "@/components/shared/blood-group-picker";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSection } from "@/components/shared/form-section";
import { LocationSelect } from "@/components/shared/location-select";
import { PhoneInput } from "@/components/shared/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { createRequest, updateRequest } from "../actions";
import { fromLocalInput, toLocalInput } from "../datetime";
import { URGENCIES, requestSchema, type RequestInput, type RequestValues } from "../schemas";

interface RequestFormProps {
  /** Set when editing an existing request. */
  requestId?: string;
  defaults: RequestInput;
  /** Set for a direct request: the one donor it is sent to. */
  target?: { id: string; name: string };
}

const URGENCY_TONE = {
  critical: "border-danger-soft-foreground bg-danger-soft text-danger-soft-foreground",
  urgent: "border-warning-soft-foreground bg-warning-soft text-warning-soft-foreground",
  normal: "border-info-soft-foreground bg-info-soft text-info-soft-foreground",
} as const;

export function RequestForm({ requestId, defaults, target }: RequestFormProps) {
  const t = useTranslations("requestForm");
  const tu = useTranslations("urgency");
  const te = useTranslations("errors");
  const router = useRouter();
  const editing = Boolean(requestId);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const form = useForm<RequestInput, unknown, RequestValues>({ resolver: zodResolver(requestSchema), defaultValues: defaults });
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = form;

  // Times are stored as ISO strings. Show them in the browser's own timezone once mounted,
  // so the server (which may run in another timezone) never decides what the user sees.
  useEffect(() => {
    if (defaults.neededBy) setValue("neededBy", toLocalInput(defaults.neededBy));
  }, [defaults.neededBy, setValue]);

  const bloodGroup = useWatch({ control, name: "bloodGroup" });
  const units = useWatch({ control, name: "unitsNeeded" });
  const urgency = useWatch({ control, name: "urgency" });
  const district = useWatch({ control, name: "district" });
  const note = useWatch({ control, name: "note" }) ?? "";

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    const payload = { ...values, neededBy: fromLocalInput(values.neededBy) };

    startTransition(async () => {
      if (requestId) {
        const result = await updateRequest(requestId, payload);
        if (!result.ok) return setServerError(te(result.error));
        toast.success(t("updated"));
        router.push(`/requests/${requestId}`);
        router.refresh();
        return;
      }
      const result = await createRequest(payload, target?.id);
      if (!result.ok) return setServerError(te(result.error));
      toast.success(t("created"));
      router.push(`/requests/${result.id}?new=1`);
    });
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {target ? <FormAlert tone="success">{t("directTo", { name: target.name })}</FormAlert> : null}
      {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}

      <FormSection title={t("patient")}>
        <FormField id="patientName" label={t("patientName")} error={errors.patientName && te(errors.patientName.message!)}>
          <Input id="patientName" {...register("patientName")} />
        </FormField>
        <FormField
          id="patientCondition"
          label={`${t("condition")} (${t("optional")})`}
          hint={t("conditionHint")}
          error={errors.patientCondition && te(errors.patientCondition.message!)}
        >
          <Input id="patientCondition" {...register("patientCondition")} />
        </FormField>
      </FormSection>

      <FormSection title={t("blood")}>
        <div className="flex flex-col gap-2">
          <span className="text-[15px] font-semibold">{t("bloodGroup")}</span>
          {editing && bloodGroup ? (
            <div className="flex items-center gap-3">
              <BloodGroupBadge group={bloodGroup} size="M" />
              <p className="text-sm text-muted-foreground">{t("bloodLocked")}</p>
            </div>
          ) : (
            <BloodGroupPicker
              label={t("bloodGroup")}
              value={bloodGroup}
              onChange={(g) => setValue("bloodGroup", g, { shouldDirty: true, shouldValidate: true })}
            />
          )}
          {errors.bloodGroup ? (
            <p role="alert" className="text-sm font-medium text-danger-soft-foreground">
              {te(errors.bloodGroup.message!)}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <span id="units-label" className="text-[15px] font-semibold">{t("units")}</span>
          <div className="flex items-center gap-3" role="group" aria-labelledby="units-label">
            <Button type="button" variant="outline" size="icon-lg" aria-label={t("fewer")} disabled={units <= 1} onClick={() => setValue("unitsNeeded", Math.max(1, units - 1), { shouldDirty: true })}>
              <Minus aria-hidden="true" />
            </Button>
            <output aria-live="polite" className="min-w-24 text-center text-2xl font-bold tabular-nums">
              {t("bags", { count: units })}
            </output>
            <Button type="button" variant="outline" size="icon-lg" aria-label={t("more")} disabled={units >= 10} onClick={() => setValue("unitsNeeded", Math.min(10, units + 1), { shouldDirty: true })}>
              <Plus aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span id="urgency-label" className="text-[15px] font-semibold">{t("urgency")}</span>
          <div role="radiogroup" aria-labelledby="urgency-label" className="grid gap-2">
            {URGENCIES.map((u) => {
              const selected = urgency === u;
              return (
                <button
                  key={u}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setValue("urgency", u, { shouldDirty: true })}
                  className={cn(
                    "flex min-h-16 items-center gap-3 rounded-md border-2 px-4 py-2 text-left transition-colors",
                    selected ? URGENCY_TONE[u] : "border-input bg-surface hover:bg-surface-muted",
                  )}
                >
                  <span aria-hidden="true" className={cn("flex size-[22px] shrink-0 items-center justify-center rounded-full border-2", selected ? "border-current" : "border-input")}>
                    <span className={cn("size-2.5 rounded-full", selected ? "bg-current" : "bg-transparent")} />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-base font-bold">{tu(u)}</span>
                    <span className="text-sm opacity-90">{t(`urgencyHint.${u}`)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <FormField id="neededBy" label={t("neededBy")} hint={t("neededByHint")} error={errors.neededBy && te(errors.neededBy.message!)}>
          <Input id="neededBy" type="datetime-local" aria-invalid={Boolean(errors.neededBy)} {...register("neededBy")} />
        </FormField>
      </FormSection>

      <FormSection title={t("hospital")}>
        <FormField id="hospitalName" label={t("hospitalName")} error={errors.hospitalName && te(errors.hospitalName.message!)}>
          <Input id="hospitalName" {...register("hospitalName")} />
        </FormField>
        <FormField
          id="hospitalAddress"
          label={`${t("hospitalAddress")} (${t("optional")})`}
          hint={t("hospitalAddressHint")}
          error={errors.hospitalAddress && te(errors.hospitalAddress.message!)}
        >
          <Input id="hospitalAddress" {...register("hospitalAddress")} />
        </FormField>
        <LocationSelect
          district={district}
          onChange={(d) => setValue("district", d, { shouldValidate: Boolean(d), shouldDirty: true })}
          error={errors.district && te(errors.district.message!)}
        />
        <FormField id="upazila" label={`${t("upazila")} (${t("optional")})`} error={errors.upazila && te(errors.upazila.message!)}>
          <Input id="upazila" {...register("upazila")} />
        </FormField>
      </FormSection>

      <FormSection title={t("contact")}>
        <FormField id="phone" label={t("phone")} hint={t("phoneHint")} error={errors.phone && te(errors.phone.message!)}>
          <PhoneInput id="phone" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
        </FormField>
        <FormField id="altPhone" label={`${t("altPhone")} (${t("optional")})`} error={errors.altPhone && te(errors.altPhone.message!)}>
          <PhoneInput id="altPhone" aria-invalid={Boolean(errors.altPhone)} {...register("altPhone")} />
        </FormField>
        <FormField id="note" label={`${t("note")} (${t("optional")})`} hint={`${note.length} / 500`} error={errors.note && te(errors.note.message!)}>
          <Textarea id="note" rows={3} maxLength={500} className="text-base leading-[1.65]" {...register("note")} />
        </FormField>
      </FormSection>

      <div className="sticky bottom-[84px] z-30 -mx-4 border-t border-border bg-surface p-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
        <Button type="submit" size="lg" className="w-full md:w-auto md:min-w-56" disabled={pending}>
          <Megaphone aria-hidden="true" />
          {pending ? t("sending") : editing ? t("saveChanges") : t("submit")}
        </Button>
      </div>
    </form>
  );
}
