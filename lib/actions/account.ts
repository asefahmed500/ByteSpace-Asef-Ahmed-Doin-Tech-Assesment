"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { requireUser, destroyUserSessions } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/tokens";
import { SESSION_COOKIE } from "@/lib/constants";
import {
  changePassword,
  revokeSession,
  updateProfile,
} from "@/lib/services/users";
import {
  changePasswordSchema,
  fieldErrors,
  updateProfileSchema,
} from "@/lib/validation/schemas";

export type AccountFormState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

export async function updateProfileAction(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireUser("/account");
  const parsed = updateProfileSchema.safeParse({
    name: formData.get("name"),
    headline: formData.get("headline"),
    bio: formData.get("bio"),
    avatar: formData.get("avatar"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await updateProfile(user.id, parsed.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not save your profile." };
  }
  revalidatePath("/account");
  revalidatePath("/dashboard");
  return { success: true, message: "Profile updated." };
}

export async function changePasswordAction(
  _prev: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const user = await requireUser("/account");
  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await changePassword(user.id, parsed.data.currentPassword, parsed.data.newPassword);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not change your password." };
  }
  // Sign out every other device after a password change.
  await destroyUserSessions(user.id, true);
  revalidatePath("/account");
  return { success: true, message: "Password updated. Other devices were signed out." };
}

export async function revokeSessionAction(
  sessionId: string,
  _formData: FormData,
): Promise<void> {
  const user = await requireUser("/account");
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token) {
    // Never let a user revoke their own current session from this control silently.
    const { Session } = await import("@/lib/db/models");
    const current = await Session.findById(sessionId).select("tokenHash").lean();
    if (current?.tokenHash === hashToken(token)) return;
  }
  await revokeSession(user.id, sessionId);
  revalidatePath("/account");
}
