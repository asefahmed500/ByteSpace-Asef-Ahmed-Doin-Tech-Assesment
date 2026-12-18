"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { enrollFree, purchaseCourse, setLessonCompleted } from "@/lib/services/enrollments";

export type EnrollState = { message?: string } | undefined;

export async function enrollFreeAction(
  courseId: string,
  slug: string,
  _prev: EnrollState,
  _formData: FormData,
): Promise<EnrollState> {
  const user = await requireUser(`/checkout/${slug}`);
  try {
    await enrollFree(user.id, courseId);
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not enroll." };
  }
  revalidatePath("/dashboard");
  redirect(`/learn/${slug}`);
}

export async function purchaseCourseAction(
  courseId: string,
  slug: string,
  _prev: EnrollState,
  _formData: FormData,
): Promise<EnrollState> {
  const user = await requireUser(`/checkout/${slug}`);

  let orderId = "";
  try {
    const result = await purchaseCourse(user.id, courseId);
    orderId = result.orderId;
  } catch (error) {
    return {
      message:
        error instanceof Error
          ? error.message
          : "Could not complete the purchase. Nothing was charged.",
    };
  }
  revalidatePath("/dashboard");
  redirect(`/checkout/success?order=${encodeURIComponent(orderId)}&course=${encodeURIComponent(slug)}`);
}

export async function setLessonCompletedAction(
  courseId: string,
  slug: string,
  lessonId: string,
  completed: boolean,
  _formData: FormData,
): Promise<void> {
  const user = await requireUser(`/learn/${slug}`);
  await setLessonCompleted(user.id, courseId, lessonId, completed);
  revalidatePath(`/learn/${slug}/${lessonId}`);
  revalidatePath(`/learn/${slug}`);
  revalidatePath(`/courses/${slug}/lessons`);
  revalidatePath("/dashboard");
}
