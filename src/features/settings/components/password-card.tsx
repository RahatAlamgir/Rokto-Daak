"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { resetPasswordSchema, type ResetPasswordValues } from "@/features/auth/schemas";
import { changePassword } from "../actions";

export function PasswordCard() {
  const t = useTranslations("settings");
  const ta = useTranslations("auth");
  const te = useTranslations("errors");
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await changePassword(values);
      if (!result.ok) return setServerError(te(result.error));
      toast.success(t("passwordChanged"));
      reset();
    });
  });

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
      <h2 className="text-lg font-semibold">{t("changePassword")}</h2>
      {/* method="post": if the form is sent before the page's scripts load, the password must never end up in the URL. */}
      <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {serverError ? <FormAlert tone="error">{serverError}</FormAlert> : null}
        <FormField
          id="password"
          label={ta("newPassword")}
          hint={ta("passwordHint")}
          error={errors.password && te(errors.password.message!)}
        >
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
        </FormField>
        <FormField
          id="confirmPassword"
          label={ta("confirmPassword")}
          error={errors.confirmPassword && te(errors.confirmPassword.message!)}
        >
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            {...register("confirmPassword")}
          />
        </FormField>
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? ta("saving") : t("changePassword")}
        </Button>
      </form>
    </section>
  );
}
