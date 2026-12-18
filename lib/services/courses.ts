import type { QueryFilter, SortOrder, Types } from "mongoose";

import { connectDB } from "@/lib/db/connect";
import { Course, CourseModule, Enrollment, Lesson, Order } from "@/lib/db/models";
import type { CourseAttrs } from "@/lib/db/models/course";
import type { UserAttrs } from "@/lib/db/models/user";
import { PAGE_SIZE, type CourseLevel, type CourseStatus } from "@/lib/constants";
import { escapeRegex, slugify } from "@/lib/utils/text";
import { parsePagination } from "@/lib/utils/pagination";
import { recordAudit } from "./audit";
import type { Actor } from "./actor";

/* ------------------------------- DTOs ------------------------------- */

export type CreatorSummary = {
  id: string;
  name: string;
  slug: string | null;
  avatar: string;
  headline: string;
};

export type CourseCardDTO = {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  image: string;
  category: string;
  level: CourseLevel;
  priceCents: number;
  currency: string;
  ratingAvg: number;
  ratingCount: number;
  enrollmentCount: number;
  lessonCount: number;
  durationMinutes: number;
  creator: CreatorSummary;
};

export type CourseDetailDTO = CourseCardDTO & {
  description: string;
  status: CourseStatus;
  featured: boolean;
  publishedAt: Date | null;
  createdAt: Date;
};

export type CourseListFilters = {
  q?: string;
  category?: string;
  level?: CourseLevel;
  sort?: "newest" | "rating" | "popular" | "price-asc" | "price-desc";
  page?: number | string;
  pageSize?: number;
};

export type CourseListResult = {
  items: CourseCardDTO[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
};

export type CourseInput = {
  title: string;
  subtitle?: string;
  description?: string;
  category: string;
  level: CourseLevel;
  priceCents: number;
  image?: string;
};

type PopulatedCourse = Omit<CourseAttrs, "creatorId"> & {
  _id: Types.ObjectId;
  creatorId: (UserAttrs & { _id: Types.ObjectId }) | null;
};

/* ------------------------------ Mapping ----------------------------- */

export function creatorSummary(user: UserAttrs & { _id: Types.ObjectId }): CreatorSummary {
  return {
    id: String(user._id),
    name: user.name,
    slug: user.slug ?? null,
    avatar: user.avatar,
    headline: user.headline,
  };
}

function mapCard(doc: PopulatedCourse): CourseCardDTO {
  const creator = doc.creatorId
    ? creatorSummary(doc.creatorId)
    : { id: "", name: "ByteSpace", slug: null, avatar: "/assets/avatars/avatar-1.png", headline: "" };
  return {
    id: String(doc._id),
    title: doc.title,
    slug: doc.slug,
    subtitle: doc.subtitle,
    image: doc.image,
    category: doc.category,
    level: doc.level,
    priceCents: doc.priceCents,
    currency: doc.currency,
    ratingAvg: doc.ratingAvg,
    ratingCount: doc.ratingCount,
    enrollmentCount: doc.enrollmentCount,
    lessonCount: doc.lessonCount,
    durationMinutes: doc.durationMinutes,
    creator,
  };
}

function mapDetail(doc: PopulatedCourse): CourseDetailDTO {
  return {
    ...mapCard(doc),
    description: doc.description,
    status: doc.status,
    featured: doc.featured,
    publishedAt: doc.publishedAt,
    createdAt: doc.createdAt,
  };
}

const SORTS: Record<NonNullable<CourseListFilters["sort"]>, Record<string, SortOrder>> = {
  newest: { createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  popular: { enrollmentCount: -1 },
  "price-asc": { priceCents: 1 },
  "price-desc": { priceCents: -1 },
};

/* --------------------------- Public reads --------------------------- */

export async function listCourses(filters: CourseListFilters = {}): Promise<CourseListResult> {
  await connectDB();
  const pageSize = filters.pageSize ?? PAGE_SIZE;
  const { page, skip } = parsePagination({ page: filters.page as string | undefined }, pageSize);

  const filter: QueryFilter<CourseAttrs> = { status: "published" };
  if (filters.category) filter.category = filters.category;
  if (filters.level) filter.level = filters.level;
  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q.slice(0, 120)), "i");
    filter.$or = [{ title: rx }, { subtitle: rx }, { description: rx }];
  }

  const [docs, total] = await Promise.all([
    Course.find(filter)
      .sort(SORTS[filters.sort ?? "newest"])
      .skip(skip)
      .limit(pageSize)
      .populate("creatorId")
      .lean(),
    Course.countDocuments(filter),
  ]);

  return {
    items: (docs as unknown as PopulatedCourse[]).map(mapCard),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    pageSize,
  };
}

export async function getCourseBySlug(slug: string): Promise<CourseDetailDTO | null> {
  await connectDB();
  const doc = await Course.findOne({ slug, status: "published" }).populate("creatorId").lean();
  return doc ? mapDetail(doc as unknown as PopulatedCourse) : null;
}

export async function getCourseForManage(
  id: string,
  actor: Actor,
): Promise<CourseDetailDTO | null> {
  await connectDB();
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  const doc = await Course.findById(id).populate("creatorId").lean();
  if (!doc) return null;
  const ownerId = String((doc.creatorId as unknown as UserAttrs & { _id: Types.ObjectId })._id);
  if (actor.role !== "admin" && ownerId !== actor.id) return null;
  return mapDetail(doc as unknown as PopulatedCourse);
}

export async function getFeaturedCourses(limit = 6): Promise<CourseCardDTO[]> {
  await connectDB();
  const docs = await Course.find({ status: "published" })
    .sort({ featured: -1, ratingAvg: -1, createdAt: -1 })
    .limit(limit)
    .populate("creatorId")
    .lean();
  return (docs as unknown as PopulatedCourse[]).map(mapCard);
}

export async function listPublishedCoursesByCreator(
  creatorId: string,
): Promise<CourseCardDTO[]> {
  await connectDB();
  const docs = await Course.find({ status: "published", creatorId })
    .sort({ ratingAvg: -1, createdAt: -1 })
    .populate("creatorId")
    .lean();
  return (docs as unknown as PopulatedCourse[]).map(mapCard);
}

export async function getRelatedCourses(
  courseId: string,
  category: string,
  limit = 3,
): Promise<CourseCardDTO[]> {
  await connectDB();
  const docs = await Course.find({
    status: "published",
    category,
    _id: { $ne: courseId },
  })
    .sort({ ratingAvg: -1 })
    .limit(limit)
    .populate("creatorId")
    .lean();
  if (docs.length >= limit) return (docs as unknown as PopulatedCourse[]).map(mapCard);

  const fill = await Course.find({
    status: "published",
    _id: { $nin: [courseId, ...docs.map((d) => d._id)] },
  })
    .sort({ ratingAvg: -1 })
    .limit(limit - docs.length)
    .populate("creatorId")
    .lean();

  return [...(docs as unknown as PopulatedCourse[]), ...(fill as unknown as PopulatedCourse[])].map(
    mapCard,
  );
}

export async function getCategoriesWithCounts(): Promise<{ category: string; count: number }[]> {
  await connectDB();
  const rows = await Course.aggregate<{ _id: string; count: number }>([
    { $match: { status: "published" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
  ]);
  return rows.map((row) => ({ category: row._id, count: row.count }));
}

export type PlatformStats = {
  courses: number;
  lessons: number;
  learners: number;
  creators: number;
  avgRating: number;
};

export async function getPlatformStats(): Promise<PlatformStats> {
  await connectDB();
  const publishedIds = (await Course.distinct("_id", {
    status: "published",
  })) as Types.ObjectId[];
  const [courses, lessons, learners, creators, rating] = await Promise.all([
    Course.countDocuments({ status: "published" }),
    Lesson.countDocuments({ courseId: { $in: publishedIds } }),
    Enrollment.distinct("userId"),
    Course.distinct("creatorId", { status: "published" }),
    Course.aggregate<{ _id: null; avg: number }>([
      { $match: { status: "published", ratingCount: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: "$ratingAvg" } } },
    ]),
  ]);
  return {
    courses,
    lessons,
    learners: learners.length,
    creators: creators.length,
    avgRating: rating[0] ? Math.round(rating[0].avg * 10) / 10 : 0,
  };
}

/* ------------------------- Creator / studio ------------------------- */

export async function listCoursesForCreator(creatorId: string): Promise<
  (CourseCardDTO & { status: CourseStatus; revenueCents: number; studentCount: number })[]
> {
  await connectDB();
  const docs = await Course.find({ creatorId }).sort({ createdAt: -1 }).populate("creatorId").lean();
  const ids = docs.map((d) => d._id);
  const [enrollments, revenue] = await Promise.all([
    Enrollment.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { courseId: { $in: ids } } },
      { $group: { _id: "$courseId", count: { $sum: 1 } } },
    ]),
    Order.aggregate<{ _id: Types.ObjectId; total: number }>([
      { $match: { courseId: { $in: ids }, status: "paid" } },
      { $group: { _id: "$courseId", total: { $sum: "$amountCents" } } },
    ]),
  ]);
  const enrollMap = new Map(enrollments.map((e) => [String(e._id), e.count]));
  const revenueMap = new Map(revenue.map((r) => [String(r._id), r.total]));

  return (docs as unknown as PopulatedCourse[]).map((doc) => ({
    ...mapCard(doc),
    status: doc.status,
    studentCount: enrollMap.get(String(doc._id)) ?? 0,
    revenueCents: revenueMap.get(String(doc._id)) ?? 0,
  }));
}

async function uniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "course";
  let slug = base;
  let n = 2;
  while (await Course.exists({ slug })) {
    slug = `${base}-${n++}`;
  }
  return slug;
}

export async function createCourse(actor: Actor, input: CourseInput): Promise<CourseDetailDTO> {
  if (actor.role !== "creator" && actor.role !== "admin") {
    throw new Error("Only creators can create courses.");
  }
  await connectDB();
  const doc = await Course.create({
    ...input,
    slug: await uniqueSlug(input.title),
    image: input.image || "/assets/courses/course-art-1.png",
    creatorId: actor.id,
    status: "draft",
  });
  await recordAudit({
    actorId: actor.id,
    action: "course.create",
    entityType: "Course",
    entityId: String(doc._id),
    meta: { title: doc.title },
  });
  const populated = await Course.findById(doc._id).populate("creatorId").lean();
  return mapDetail(populated as unknown as PopulatedCourse);
}

export async function updateCourse(
  id: string,
  actor: Actor,
  input: CourseInput,
): Promise<void> {
  await connectDB();
  const course = await Course.findById(id);
  if (!course) throw new Error("Course not found.");
  if (actor.role !== "admin" && String(course.creatorId) !== actor.id) {
    throw new Error("You do not have permission to edit this course.");
  }
  Object.assign(course, {
    ...input,
    image: input.image || course.image,
    slug: input.title !== course.title ? await uniqueSlug(input.title) : course.slug,
  });
  await course.save();
  await recordAudit({
    actorId: actor.id,
    action: "course.update",
    entityType: "Course",
    entityId: id,
    meta: { title: course.title },
  });
}

export async function setCourseStatus(
  id: string,
  actor: Actor,
  status: CourseStatus,
): Promise<void> {
  await connectDB();
  const course = await Course.findById(id);
  if (!course) throw new Error("Course not found.");
  if (actor.role !== "admin" && String(course.creatorId) !== actor.id) {
    throw new Error("You do not have permission to change this course.");
  }
  if (status === "published") {
    const lessons = await Lesson.countDocuments({ courseId: id });
    if (lessons === 0) throw new Error("Add at least one lesson before publishing.");
  }
  course.status = status;
  if (status === "published" && !course.publishedAt) course.publishedAt = new Date();
  await course.save();
  await recordAudit({
    actorId: actor.id,
    action: `course.${status}`,
    entityType: "Course",
    entityId: id,
  });
}

export async function archiveCourse(id: string, actor: Actor): Promise<void> {
  await setCourseStatus(id, actor, "archived");
}

/* ---------------------------- Curriculum ---------------------------- */

export type LessonDTO = {
  id: string;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  order: number;
  isPreview: boolean;
};

export type ModuleWithLessons = {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: LessonDTO[];
};

export async function getCurriculum(courseId: string): Promise<ModuleWithLessons[]> {
  await connectDB();
  const [modules, lessons] = await Promise.all([
    CourseModule.find({ courseId }).sort({ order: 1 }).lean(),
    Lesson.find({ courseId }).sort({ order: 1 }).lean(),
  ]);
  return modules.map((mod) => ({
    id: String(mod._id),
    title: mod.title,
    description: mod.description,
    order: mod.order,
    lessons: lessons
      .filter((lesson) => String(lesson.moduleId) === String(mod._id))
      .map((lesson) => ({
        id: String(lesson._id),
        title: lesson.title,
        description: lesson.description,
        content: lesson.content,
        videoUrl: lesson.videoUrl,
        durationMinutes: lesson.durationMinutes,
        order: lesson.order,
        isPreview: lesson.isPreview,
      })),
  }));
}

export async function recalcCourseStats(courseId: string): Promise<void> {
  await connectDB();
  const lessons = await Lesson.find({ courseId }).select("durationMinutes").lean();
  await Course.updateOne(
    { _id: courseId },
    {
      $set: {
        lessonCount: lessons.length,
        durationMinutes: lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0),
      },
    },
  );
}

async function assertCourseOwner(courseId: string, actor: Actor): Promise<CourseAttrs & { _id: Types.ObjectId }> {
  await connectDB();
  const course = await Course.findById(courseId).lean();
  if (!course) throw new Error("Course not found.");
  if (actor.role !== "admin" && String(course.creatorId) !== actor.id) {
    throw new Error("You do not have permission to edit this course.");
  }
  return course as CourseAttrs & { _id: Types.ObjectId };
}

export async function createModule(
  courseId: string,
  actor: Actor,
  input: { title: string; description?: string },
): Promise<void> {
  await assertCourseOwner(courseId, actor);
  const last = await CourseModule.findOne({ courseId }).sort({ order: -1 }).select("order").lean();
  await CourseModule.create({
    courseId,
    title: input.title,
    description: input.description ?? "",
    order: (last?.order ?? 0) + 1,
  });
  await recordAudit({ actorId: actor.id, action: "module.create", entityType: "Course", entityId: courseId });
}

export async function updateModule(
  moduleId: string,
  actor: Actor,
  input: { title: string; description?: string },
): Promise<void> {
  await connectDB();
  const mod = await CourseModule.findById(moduleId);
  if (!mod) throw new Error("Module not found.");
  await assertCourseOwner(String(mod.courseId), actor);
  mod.title = input.title;
  mod.description = input.description ?? "";
  await mod.save();
}

export async function deleteModule(moduleId: string, actor: Actor): Promise<void> {
  await connectDB();
  const mod = await CourseModule.findById(moduleId);
  if (!mod) throw new Error("Module not found.");
  await assertCourseOwner(String(mod.courseId), actor);
  const lessonIds = await Lesson.find({ moduleId }).distinct("_id");
  await Lesson.deleteMany({ moduleId });
  await CourseModule.deleteOne({ _id: moduleId });
  await syncEnrollmentsAfterLessonRemoval(String(mod.courseId), lessonIds.map(String));
  await recalcCourseStats(String(mod.courseId));
  await recordAudit({ actorId: actor.id, action: "module.delete", entityType: "Course", entityId: String(mod.courseId) });
}

export async function createLesson(
  courseId: string,
  moduleId: string,
  actor: Actor,
  input: {
    title: string;
    description?: string;
    content?: string;
    videoUrl?: string;
    durationMinutes: number;
    isPreview?: boolean;
  },
): Promise<void> {
  await assertCourseOwner(courseId, actor);
  const mod = await CourseModule.findOne({ _id: moduleId, courseId }).lean();
  if (!mod) throw new Error("Module not found in this course.");
  const last = await Lesson.findOne({ courseId }).sort({ order: -1 }).select("order").lean();
  await Lesson.create({
    courseId,
    moduleId,
    title: input.title,
    description: input.description ?? "",
    content: input.content ?? "",
    videoUrl: input.videoUrl ?? "",
    durationMinutes: input.durationMinutes,
    isPreview: input.isPreview ?? false,
    order: (last?.order ?? 0) + 1,
  });
  await recalcCourseStats(courseId);
  await recordAudit({ actorId: actor.id, action: "lesson.create", entityType: "Course", entityId: courseId });
}

export async function updateLesson(
  lessonId: string,
  actor: Actor,
  input: {
    title: string;
    description?: string;
    content?: string;
    videoUrl?: string;
    durationMinutes: number;
    isPreview?: boolean;
  },
): Promise<void> {
  await connectDB();
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) throw new Error("Lesson not found.");
  await assertCourseOwner(String(lesson.courseId), actor);
  lesson.title = input.title;
  lesson.description = input.description ?? "";
  lesson.content = input.content ?? "";
  lesson.videoUrl = input.videoUrl ?? "";
  lesson.durationMinutes = input.durationMinutes;
  lesson.isPreview = input.isPreview ?? false;
  await lesson.save();
  await recalcCourseStats(String(lesson.courseId));
}

export async function deleteLesson(lessonId: string, actor: Actor): Promise<void> {
  await connectDB();
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) throw new Error("Lesson not found.");
  await assertCourseOwner(String(lesson.courseId), actor);
  const courseId = String(lesson.courseId);
  await Lesson.deleteOne({ _id: lessonId });
  await syncEnrollmentsAfterLessonRemoval(courseId, [lessonId]);
  await recalcCourseStats(courseId);
  await recordAudit({ actorId: actor.id, action: "lesson.delete", entityType: "Course", entityId: courseId });
}

/** Keep enrollment progress consistent after lessons are deleted. */
async function syncEnrollmentsAfterLessonRemoval(
  courseId: string,
  lessonIds: string[],
): Promise<void> {
  if (lessonIds.length === 0) return;
  await Enrollment.updateMany(
    { courseId },
    { $pull: { completedLessons: { $in: lessonIds } } },
  );
  const total = await Lesson.countDocuments({ courseId });
  const enrollments = await Enrollment.find({ courseId }).lean();
  for (const enrollment of enrollments) {
    const completed = enrollment.completedLessons.length;
    const progressPct = total === 0 ? 0 : Math.round((completed / total) * 100);
    await Enrollment.updateOne(
      { _id: enrollment._id },
      {
        $set: {
          progressPct,
          status: progressPct === 100 ? "completed" : "active",
          completedAt: progressPct === 100 ? (enrollment.completedAt ?? new Date()) : null,
        },
      },
    );
  }
}
