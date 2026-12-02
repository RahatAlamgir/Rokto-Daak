import { z } from "zod";

// Error messages are keys under `errors` in messages/*.json. Forms translate them.
const email = z
  .string()
  .trim()
  .min(1, { error: "required" })
  .pipe(z.email({ error: "emailInvalid" }));

const newPassword = z
  .string()
  .min(8, { error: "passwordShort" })
  .max(72, { error: "passwordLong" });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, { error: "required" }),
  next: z.string().optional(),
});

export const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, { error: "nameShort" }).max(80, { error: "nameLong" }),
    email,
    password: newPassword,
    confirmPassword: z.string().min(1, { error: "required" }),
    acceptTerms: z.literal(true, { error: "termsRequired" }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    error: "passwordMismatch",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string().min(1, { error: "required" }),
  })
  .refine((v) => v.password === v.confirmPassword, {
    error: "passwordMismatch",
    path: ["confirmPassword"],
  });

export type LoginValues = z.infer<typeof loginSchema>;
export type SignupValues = z.infer<typeof signupSchema>;
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
