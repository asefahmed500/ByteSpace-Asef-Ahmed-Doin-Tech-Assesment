"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/services/notifications";

export async function markAllNotificationsReadAction(): Promise<void> {
  const user = await requireUser("/dashboard/notifications");
  await markAllNotificationsRead(user.id);
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}

export async function markNotificationReadAction(id: string): Promise<void> {
  const user = await requireUser("/dashboard/notifications");
  await markNotificationRead(user.id, id);
  revalidatePath("/dashboard/notifications");
  revalidatePath("/dashboard");
}
