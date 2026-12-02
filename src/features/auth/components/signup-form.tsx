"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { resendConfirmation, signup, type AuthErrorKey } from "../actions";
import { signupSchema, type SignupValues } from "../schemas";
import { GoogleButton } from "./google-button";

export function SignupForm() {
  const t = useTranslations("auth");
  const te = useTranslations("errors");
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<AuthErrorKey | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { fullName: "", email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await signup(values);
      if (!result) return;
      if (!result.ok) setServerError(result.error);
      else if (result.status === "check_inbox") setSentTo(values.email);
    });
  });

  function resend() {
    if (!sentTo) return;
    startTransition(async () => {
      const result = await resendConfirmation(sentTo);
      if (result.ok) toast.success(t("resent"));
      else toast.error(te(result.error));
    });
  }

  if (sentTo) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-primary-soft text-primary">
          <MailCheck className="size-8" aria-hidden="true" />
        </span>
        <h2 className="text-[22px] font-semibold">{t("checkInboxTitle")}</h2>
        <p className="text-base text-muted-foreground">{t("checkInboxText", { email: sentTo })}</p>
        <Button type="button" variant="outline" className="w-full" disabled={pending} onClick={resend}>
          {t("resend")}
        </Button>
      </div>
    );
  }

  const field = <K extends keyof SignupValues>(name: K) => ({
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    ...register(name),
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <GoogleButton />
      {serverError ? <FormAlert tone="error">{te(serverError)}</FormAlert> : null}

      <FormField id="fullName" label={t("fullName")} error={errors.fullName && te(errors.fullName.message!)}>
        <Input id="fullName" autoComplete="name" {...field("fullName")} />
      </FormField>

      <FormField id="email" label={t("email")} error={errors.email && te(errors.email.message!)}>
        <Input id="email" type="email" inputMode="email" autoComplete="email" {...field("email")} />
      </FormField>

      <FormField
        id="password"
        label={t("password")}
        hint={t("passwordHint")}
        error={errors.password && te(errors.password.message!)}
      >
        <PasswordInput id="password" autoComplete="new-password" {...field("password")} />
      </FormField>

      <FormField
        id="confirmPassword"
        label={t("confirmPassword")}
        error={errors.confirmPassword && te(errors.confirmPassword.message!)}
      >
        <PasswordInput id="confirmPassword" autoComplete="new-password" {...field("confirmPassword")} />
      </FormField>

      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-3 text-[15px] leading-snug">
          <input
            type="checkbox"
            className="mt-0.5 size-5 shrink-0 accent-primary"
            {...field("acceptTerms")}
          />
          <span>
            {t.rich("terms", {
              link: (chunks) => (
                <Link href="/terms" className="font-semibold text-primary underline">
                  {chunks}
                </Link>
              ),
            })}
          </span>
        </label>
        {errors.acceptTerms ? (
          <p id="acceptTerms-error" role="alert" className="text-sm font-medium text-danger-soft-foreground">
            {te(errors.acceptTerms.message!)}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? t("signingUp") : t("signupSubmit")}
      </Button>
    </form>
  );
}
