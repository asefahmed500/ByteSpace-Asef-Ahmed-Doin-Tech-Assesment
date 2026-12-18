"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { toggleFollow } from "@/lib/services/creators";

export async function toggleFollowAction(
  creatorId: string,
  path: string,
  _formData: FormData,
): Promise<void> {
  const user = await requireUser(path);
  await toggleFollow(user.id, creatorId);
  revalidatePath(path);
}
