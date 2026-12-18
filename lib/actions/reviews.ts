"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { fieldErrors, reviewSchema } from "@/lib/validation/schemas";
import { deleteReview, upsertReview } from "@/lib/services/reviews";

export type ReviewState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

export async function submitReviewAction(
  courseId: string,
  slug: string,
  _prev: ReviewState,
  formData: FormData,
): Promise<ReviewState> {
  const user = await requireUser(`/courses/${slug}/reviews`);
  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating"),
    text: formData.get("text"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await upsertReview(user.id, courseId, parsed.data);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not save your review." };
  }
  revalidatePath(`/courses/${slug}/reviews`);
  revalidatePath(`/courses/${slug}`);
  return { success: true, message: "Your review has been saved." };
}

export async function deleteReviewAction(
  reviewId: string,
  slug: string,
  _formData: FormData,
): Promise<void> {
  const user = await requireUser(`/courses/${slug}/reviews`);
  await deleteReview({ id: user.id, role: user.role }, reviewId);
  revalidatePath(`/courses/${slug}/reviews`);
  revalidatePath(`/courses/${slug}`);
}
