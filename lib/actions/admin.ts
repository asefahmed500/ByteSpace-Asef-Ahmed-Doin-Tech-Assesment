"use server";

import { revalidatePath } from "next/cache";

import { requireRole } from "@/lib/auth/session";
import { resolveSupportMessage, updateUserRole, updateUserStatus } from "@/lib/services/admin";
import { reviewApplication } from "@/lib/services/creators";
import { ROLES, type Role } from "@/lib/constants";

export async function updateUserRoleAction(
  userId: string,
  _formData: FormData,
): Promise<void> {
  const admin = await requireRole(["admin"], "/admin/users");
  const role = String(_formData.get("role") ?? "");
  if (!ROLES.includes(role as Role)) throw new Error("Unknown role.");
  await updateUserRole({ id: admin.id, role: admin.role }, userId, role as Role);
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

export async function updateUserStatusAction(
  userId: string,
  status: "active" | "suspended",
  _formData: FormData,
): Promise<void> {
  const admin = await requireRole(["admin"], "/admin/users");
  await updateUserStatus({ id: admin.id, role: admin.role }, userId, status);
  revalidatePath("/admin/users");
}

export async function resolveSupportAction(
  messageId: string,
  _formData: FormData,
): Promise<void> {
  const admin = await requireRole(["admin"], "/admin");
  await resolveSupportMessage({ id: admin.id, role: admin.role }, messageId);
  revalidatePath("/admin");
}

export async function reviewApplicationAction(
  applicationId: string,
  _formData: FormData,
): Promise<void> {
  const admin = await requireRole(["admin"], "/admin");
  const decision = String(_formData.get("decision") ?? "");
  if (decision !== "approved" && decision !== "rejected") {
    throw new Error("Choose approve or reject.");
  }
  const note = String(_formData.get("note") ?? "").slice(0, 1000);
  await reviewApplication(
    { id: admin.id, role: admin.role },
    applicationId,
    decision,
    note,
  );
  revalidatePath("/admin");
  revalidatePath("/creators");
}
