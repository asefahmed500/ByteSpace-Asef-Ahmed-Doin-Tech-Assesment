"use server";

import { redirect } from "next/navigation";

import {
  fieldErrors,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/schemas";
import {
  authenticate,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from "@/lib/services/users";
import { createUserSession, destroyCurrentSession, getRequestMeta } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { safeNextPath } from "@/lib/utils/redirect";

export type AuthFormState =
  | {
      errors?: Record<string, string>;
      message?: string;
      values?: { name?: string; email?: string };
    }
  | undefined;

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const raw = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: { email: raw.email } };
  }
  if (!rateLimit(`login:${parsed.data.email}`, 10)) {
    return { message: rateLimitMessage(), values: { email: raw.email } };
  }

  try {
    const user = await authenticate(parsed.data.email, parsed.data.password);
    await createUserSession(user.id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Sign in failed.",
      values: { email: raw.email },
    };
  }

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      errors: fieldErrors(parsed.error),
      values: { name: raw.name, email: raw.email },
    };
  }

  const meta = await getRequestMeta();
  if (!rateLimit(`register:${meta.ip}`, 5)) {
    return { message: rateLimitMessage(), values: { name: raw.name, email: raw.email } };
  }

  try {
    const user = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
    await createUserSession(user.id);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Could not create your account.",
      values: { name: raw.name, email: raw.email },
    };
  }

  redirect(safeNextPath(String(formData.get("next") ?? "")));
}

export async function logoutAction(): Promise<void> {
  await destroyCurrentSession();
  redirect("/");
}

export type ForgotPasswordState =
  | { message?: string; devResetUrl?: string }
  | undefined;

export async function forgotPasswordAction(
  _prev: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { message: "Enter a valid email address." };
  }
  const meta = await getRequestMeta();
  if (!rateLimit(`forgot:${meta.ip}`, 5)) return { message: rateLimitMessage() };

  const result = await requestPasswordReset(parsed.data.email);
  return {
    message:
      "If an account exists for that email, a password reset link has been created.",
    devResetUrl: result.devToken ? `/reset-password?token=${result.devToken}` : undefined,
  };
}

export type ResetPasswordState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

export async function resetPasswordAction(
  _prev: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    token: String(formData.get("token") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await resetPassword(parsed.data.token, parsed.data.password);
    return { success: true, message: "Your password has been updated. You can now sign in." };
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not reset your password." };
  }
}
