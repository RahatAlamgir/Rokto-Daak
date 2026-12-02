"use server";

import { redirect } from "next/navigation";
import { safeNext } from "@/lib/auth/safe-next";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  type ForgotPasswordValues,
  type LoginValues,
  type ResetPasswordValues,
  type SignupValues,
} from "./schemas";

/** Keys under `errors` in messages/*.json. */
export type AuthErrorKey =
  | "invalidInput"
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "alreadyRegistered"
  | "rateLimited"
  | "linkExpired"
  | "generic";

export type AuthResult =
  | { ok: true; status?: "check_inbox" | "reset_sent" }
  | { ok: false; error: AuthErrorKey };

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

function mapError(error: { code?: string; status?: number }): AuthErrorKey {
  switch (error.code) {
    case "invalid_credentials":
      return "invalidCredentials";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "alreadyRegistered";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rateLimited";
    default:
      return error.status === 429 ? "rateLimited" : "generic";
  }
}

export async function login(values: LoginValues): Promise<AuthResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  // Never reveal whether the email exists: all other failures look the same.
  if (error) return { ok: false, error: mapError(error) };

  redirect(safeNext(parsed.data.next));
}

export async function signup(values: SignupValues): Promise<AuthResult> {
  const parsed = signupSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });
  if (error) return { ok: false, error: mapError(error) };

  // With "Confirm email" on, there is no session yet: ask the user to check the inbox.
  if (!data.session) return { ok: true, status: "check_inbox" };
  redirect("/onboarding");
}

export async function resendConfirmation(email: string): Promise<AuthResult> {
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: { emailRedirectTo: `${siteUrl}/auth/callback` },
  });
  if (error) return { ok: false, error: mapError(error) };
  return { ok: true };
}

export async function requestPasswordReset(values: ForgotPasswordValues): Promise<AuthResult> {
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });
  // Same answer whether or not the account exists. Only report rate limits.
  if (error && mapError(error) === "rateLimited") return { ok: false, error: "rateLimited" };
  return { ok: true, status: "reset_sent" };
}

export async function resetPassword(values: ResetPasswordValues): Promise<AuthResult> {
  const parsed = resetPasswordSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: "invalidInput" };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, error: "linkExpired" };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, error: mapError(error) };

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
