"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { resetPassword, type AuthErrorKey } from "../actions";
import { resetPasswordSchema, type ResetPasswordValues } from "../schemas";

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const te = useTranslations("errors");
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<AuthErrorKey | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await resetPassword(values);
      if (result && !result.ok) setServerError(result.error);
    });
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {serverError ? <FormAlert tone="error">{te(serverError)}</FormAlert> : null}
      <FormField
        id="password"
        label={t("newPassword")}
        hint={t("passwordHint")}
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
        label={t("confirmPassword")}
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
        {pending ? t("saving") : t("resetSubmit")}
      </Button>
    </form>
  );
}
