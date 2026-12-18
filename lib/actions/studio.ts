"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";
import {
  courseSchema,
  fieldErrors,
  lessonSchema,
  moduleSchema,
} from "@/lib/validation/schemas";
import {
  createCourse,
  createLesson,
  createModule,
  deleteLesson,
  deleteModule,
  setCourseStatus,
  updateCourse,
  updateLesson,
  updateModule,
} from "@/lib/services/courses";
import type { CourseStatus } from "@/lib/constants";

export type StudioFormState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

/* ------------------------------ Courses ----------------------------- */

export async function createCourseAction(
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = courseSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    description: formData.get("description"),
    category: formData.get("category"),
    level: formData.get("level"),
    priceCents: Math.round(Number(formData.get("price") ?? 0) * 100),
    image: formData.get("image"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  let courseId = "";
  try {
    const course = await createCourse({ id: user.id, role: user.role }, parsed.data);
    courseId = course.id;
  } catch (error) {
    return { message: toMessage(error) };
  }
  redirect(`/studio/courses/${courseId}`);
}

export async function updateCourseAction(
  courseId: string,
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = courseSchema.safeParse({
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    description: formData.get("description"),
    category: formData.get("category"),
    level: formData.get("level"),
    priceCents: Math.round(Number(formData.get("price") ?? 0) * 100),
    image: formData.get("image"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  try {
    await updateCourse(courseId, { id: user.id, role: user.role }, parsed.data);
  } catch (error) {
    return { message: toMessage(error) };
  }
  revalidatePath(`/studio/courses/${courseId}`);
  revalidatePath("/studio");
  return { success: true, message: "Course details saved." };
}

export async function setCourseStatusAction(
  courseId: string,
  status: CourseStatus,
  _formData: FormData,
): Promise<void> {
  const user = await requireRole(["creator", "admin"], "/studio");
  await setCourseStatus(courseId, { id: user.id, role: user.role }, status);
  revalidatePath(`/studio/courses/${courseId}`);
  revalidatePath("/studio");
  revalidatePath("/courses");
}

/* ------------------------------ Modules ----------------------------- */

export async function createModuleAction(
  courseId: string,
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = moduleSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await createModule(courseId, { id: user.id, role: user.role }, parsed.data);
  } catch (error) {
    return { message: toMessage(error) };
  }
  revalidatePath(`/studio/courses/${courseId}`);
  return { success: true, message: "Module added." };
}

export async function updateModuleAction(
  moduleId: string,
  courseId: string,
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = moduleSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await updateModule(moduleId, { id: user.id, role: user.role }, parsed.data);
  } catch (error) {
    return { message: toMessage(error) };
  }
  revalidatePath(`/studio/courses/${courseId}`);
  return { success: true, message: "Module updated." };
}

export async function deleteModuleAction(
  moduleId: string,
  courseId: string,
  _formData: FormData,
): Promise<void> {
  const user = await requireRole(["creator", "admin"], "/studio");
  await deleteModule(moduleId, { id: user.id, role: user.role });
  revalidatePath(`/studio/courses/${courseId}`);
}

/* ------------------------------ Lessons ----------------------------- */

export async function createLessonAction(
  courseId: string,
  moduleId: string,
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = lessonSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    content: formData.get("content"),
    videoUrl: formData.get("videoUrl"),
    durationMinutes: formData.get("durationMinutes"),
    isPreview: formData.get("isPreview") === "on",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await createLesson(courseId, moduleId, { id: user.id, role: user.role }, parsed.data);
  } catch (error) {
    return { message: toMessage(error) };
  }
  revalidatePath(`/studio/courses/${courseId}`);
  return { success: true, message: "Lesson added." };
}

export async function updateLessonAction(
  lessonId: string,
  courseId: string,
  _prev: StudioFormState,
  formData: FormData,
): Promise<StudioFormState> {
  const user = await requireRole(["creator", "admin"], "/studio");
  const parsed = lessonSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    content: formData.get("content"),
    videoUrl: formData.get("videoUrl"),
    durationMinutes: formData.get("durationMinutes"),
    isPreview: formData.get("isPreview") === "on",
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await updateLesson(lessonId, { id: user.id, role: user.role }, parsed.data);
  } catch (error) {
    return { message: toMessage(error) };
  }
  revalidatePath(`/studio/courses/${courseId}`);
  return { success: true, message: "Lesson updated." };
}

export async function deleteLessonAction(
  lessonId: string,
  courseId: string,
  _formData: FormData,
): Promise<void> {
  const user = await requireRole(["creator", "admin"], "/studio");
  await deleteLesson(lessonId, { id: user.id, role: user.role });
  revalidatePath(`/studio/courses/${courseId}`);
}
