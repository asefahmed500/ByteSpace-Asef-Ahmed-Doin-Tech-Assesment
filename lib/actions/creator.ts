"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { applyForCreator } from "@/lib/services/creators";
import {
  creatorApplicationSchema,
  fieldErrors,
} from "@/lib/validation/schemas";

export type CreatorApplyState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

export async function applyForCreatorAction(
  _prev: CreatorApplyState,
  formData: FormData,
): Promise<CreatorApplyState> {
  const user = await requireUser("/become-a-creator");
  const parsed = creatorApplicationSchema.safeParse({
    motivation: formData.get("motivation"),
    portfolioUrl: formData.get("portfolioUrl"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await applyForCreator(user.id, parsed.data);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Could not submit your application.",
    };
  }
  revalidatePath("/become-a-creator");
  return { success: true, message: "Application submitted. We'll notify you when it's reviewed." };
}
