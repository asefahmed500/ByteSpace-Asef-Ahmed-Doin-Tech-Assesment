import { randomUUID } from "node:crypto";
import type { Types } from "mongoose";

import { Course, CourseModule, Lesson, User } from "@/lib/db/models";
import type { CourseAttrs } from "@/lib/db/models/course";
import type { UserAttrs } from "@/lib/db/models/user";
import { hashPassword } from "@/lib/auth/password";

export async function createUser(overrides: Partial<UserAttrs> = {}) {
  return User.create({
    name: "Test User",
    email: `user-${randomUUID()}@test.dev`,
    passwordHash: await hashPassword("Password1"),
    role: "student",
    ...overrides,
  });
}

export async function createCourse(
  creatorId: Types.ObjectId | string,
  overrides: Partial<CourseAttrs> = {},
) {
  return Course.create({
    title: "Test Course",
    slug: `course-${randomUUID()}`,
    subtitle: "A test course",
    description: "Description",
    image: "/assets/courses/course-art-1.png",
    category: "Design",
    level: "Beginner",
    priceCents: 0,
    status: "published",
    creatorId,
    publishedAt: new Date(),
    ...overrides,
  });
}

export async function addLesson(
  courseId: Types.ObjectId | string,
  options: { title?: string; durationMinutes?: number; order?: number; isPreview?: boolean } = {},
) {
  let mod = await CourseModule.findOne({ courseId }).lean();
  if (!mod) {
    mod = (
      await CourseModule.create({
        courseId,
        title: "Module 1",
        description: "Module description",
        order: 1,
      })
    ).toObject();
  }
  const lesson = await Lesson.create({
    courseId,
    moduleId: mod._id,
    title: options.title ?? "Lesson",
    description: "",
    content: "Lesson content",
    durationMinutes: options.durationMinutes ?? 10,
    order: options.order ?? (await Lesson.countDocuments({ courseId })) + 1,
    isPreview: options.isPreview ?? false,
  });
  return { module, lesson };
}
