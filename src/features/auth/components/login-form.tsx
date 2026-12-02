"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, type AuthErrorKey } from "../actions";
import { loginSchema, type LoginValues } from "../schemas";
import { GoogleButton } from "./google-button";

export function LoginForm({ next, linkError }: { next?: string; linkError?: boolean }) {
  const t = useTranslations("auth");
  const te = useTranslations("errors");
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<AuthErrorKey | null>(linkError ? "linkExpired" : null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", next },
  });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      // On success the server action redirects, so a result only comes back on failure.
      const result = await login(values);
      if (result && !result.ok) setServerError(result.error);
    });
  });

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <GoogleButton next={next} />
      {serverError ? <FormAlert tone="error">{te(serverError)}</FormAlert> : null}

      <FormField id="email" label={t("email")} error={errors.email && te(errors.email.message!)}>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
      </FormField>

      <FormField id="password" label={t("password")} error={errors.password && te(errors.password.message!)}>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
      </FormField>

      <Link href="/forgot-password" className="w-fit text-[15px] font-semibold text-primary">
        {t("forgot")}
      </Link>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? t("loggingIn") : t("loginSubmit")}
      </Button>
    </form>
  );
}
