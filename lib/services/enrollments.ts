import { randomUUID } from "node:crypto";
import type { Types } from "mongoose";

import { connectDB } from "@/lib/db/connect";
import { Course, Enrollment, Lesson, Order, Review } from "@/lib/db/models";
import type { EnrollmentStatus } from "@/lib/constants";
import { notify } from "./notifications";
import { recordAudit } from "./audit";
import { getCurriculum, type CourseCardDTO, type ModuleWithLessons } from "./courses";

export type EnrollmentDTO = {
  id: string;
  courseId: string;
  status: EnrollmentStatus;
  progressPct: number;
  completedLessonIds: string[];
  lastLessonId: string | null;
  completedAt: Date | null;
  createdAt: Date;
};

export type MyCourseDTO = {
  enrollment: EnrollmentDTO;
  course: CourseCardDTO;
  nextLesson: { id: string; title: string } | null;
};

function mapEnrollment(doc: {
  _id: Types.ObjectId;
  courseId: Types.ObjectId;
  status: EnrollmentStatus;
  progressPct: number;
  completedLessons: Types.ObjectId[];
  lastLessonId: Types.ObjectId | null;
  completedAt: Date | null;
  createdAt: Date;
}): EnrollmentDTO {
  return {
    id: String(doc._id),
    courseId: String(doc.courseId),
    status: doc.status,
    progressPct: doc.progressPct,
    completedLessonIds: doc.completedLessons.map(String),
    lastLessonId: doc.lastLessonId ? String(doc.lastLessonId) : null,
    completedAt: doc.completedAt,
    createdAt: doc.createdAt,
  };
}

export async function getEnrollment(
  userId: string,
  courseId: string,
): Promise<EnrollmentDTO | null> {
  await connectDB();
  if (!/^[a-f\d]{24}$/i.test(courseId)) return null;
  const doc = await Enrollment.findOne({ userId, courseId }).lean();
  return doc ? mapEnrollment(doc) : null;
}

export type CourseAccess = {
  enrolled: boolean;
  canLearn: boolean;
  isOwner: boolean;
  isAdmin: boolean;
  enrollment: EnrollmentDTO | null;
};

export async function getCourseAccess(
  userId: string,
  courseId: string,
  role: string,
): Promise<CourseAccess> {
  await connectDB();
  const [course, enrollment] = await Promise.all([
    Course.findById(courseId).select("creatorId").lean(),
    Enrollment.findOne({ userId, courseId }).lean(),
  ]);
  const isOwner = Boolean(course && String(course.creatorId) === userId);
  const isAdmin = role === "admin";
  return {
    enrolled: Boolean(enrollment),
    canLearn: Boolean(enrollment) || isOwner || isAdmin,
    isOwner,
    isAdmin,
    enrollment: enrollment ? mapEnrollment(enrollment) : null,
  };
}

async function incrementEnrollmentCount(courseId: string): Promise<void> {
  await Course.updateOne({ _id: courseId }, { $inc: { enrollmentCount: 1 } });
}

/** Enroll in a free course. Paid courses must go through checkout. */
export async function enrollFree(userId: string, courseId: string): Promise<EnrollmentDTO> {
  await connectDB();
  const course = await Course.findById(courseId).lean();
  if (!course || course.status !== "published") throw new Error("Course not found.");
  if (course.priceCents > 0) throw new Error("This course requires payment.");

  const existing = await Enrollment.findOne({ userId, courseId }).lean();
  if (existing) return mapEnrollment(existing);

  const enrollment = await Enrollment.create({ userId, courseId });
  await incrementEnrollmentCount(courseId);
  await notify({
    userId,
    type: "enrollment",
    title: `You're enrolled in "${course.title}"`,
    body: "Jump in and start learning at your own pace.",
    href: `/courses/${course.slug}/lessons`,
  });
  await recordAudit({
    actorId: userId,
    action: "enrollment.create",
    entityType: "Course",
    entityId: courseId,
    meta: { title: course.title, priceCents: 0 },
  });
  return mapEnrollment(enrollment.toObject());
}

/**
 * Complete a purchase. The demo provider records a paid order without
 * contacting a payment gateway; a real gateway would replace this flow
 * behind the same service boundary (see README).
 */
export async function purchaseCourse(
  userId: string,
  courseId: string,
): Promise<{ orderId: string; enrollment: EnrollmentDTO }> {
  if (process.env.PAYMENTS_MODE === "stripe") {
    throw new Error(
      "Stripe checkout is not configured in this deployment. Set PAYMENTS_MODE=demo to use the local checkout, or wire a Stripe session provider.",
    );
  }
  await connectDB();
  const course = await Course.findById(courseId).lean();
  if (!course || course.status !== "published") throw new Error("Course not found.");

  const existing = await Enrollment.findOne({ userId, courseId }).lean();
  if (existing) {
    const order = await Order.findOne({ userId, courseId, status: "paid" }).lean();
    return {
      orderId: order ? String(order._id) : "",
      enrollment: mapEnrollment(existing),
    };
  }

  const order = await Order.create({
    userId,
    courseId,
    amountCents: course.priceCents,
    currency: course.currency,
    status: "paid",
    provider: process.env.PAYMENTS_MODE === "stripe" ? "stripe" : "demo",
    providerRef: `demo_${randomUUID()}`,
    paidAt: new Date(),
  });

  try {
    const enrollment = await Enrollment.create({ userId, courseId });
    await incrementEnrollmentCount(courseId);
    await notify({
      userId,
      type: "enrollment",
      title: `You're enrolled in "${course.title}"`,
      body: "Your purchase is complete. Start learning today.",
      href: `/courses/${course.slug}/lessons`,
    });
    await recordAudit({
      actorId: userId,
      action: "order.paid",
      entityType: "Order",
      entityId: String(order._id),
      meta: { courseId, amountCents: course.priceCents },
    });
    return { orderId: String(order._id), enrollment: mapEnrollment(enrollment.toObject()) };
  } catch (error) {
    await Order.updateOne({ _id: order._id }, { $set: { status: "refunded" } });
    throw error;
  }
}

/**
 * Toggle a lesson's completed state for an enrolled learner and
 * recompute progress atomically from the resulting document.
 */
export async function setLessonCompleted(
  userId: string,
  courseId: string,
  lessonId: string,
  completed: boolean,
): Promise<{ progressPct: number; completedLessonIds: string[]; courseCompleted: boolean }> {
  await connectDB();
  const enrollment = await Enrollment.findOne({ userId, courseId });
  if (!enrollment) throw new Error("You are not enrolled in this course.");

  const lesson = await Lesson.findOne({ _id: lessonId, courseId }).select("_id title").lean();
  if (!lesson) throw new Error("Lesson not found.");

  const wasCompleted = enrollment.status === "completed";
  await Enrollment.updateOne(
    { _id: enrollment._id },
    completed
      ? { $addToSet: { completedLessons: lessonId }, $set: { lastLessonId: lessonId } }
      : { $pull: { completedLessons: lessonId }, $set: { lastLessonId: lessonId } },
  );

  const updated = await Enrollment.findById(enrollment._id).lean();
  if (!updated) throw new Error("Enrollment not found.");

  const total = await Lesson.countDocuments({ courseId });
  const completedCount = updated.completedLessons.length;
  const progressPct = total === 0 ? 0 : Math.round((completedCount / total) * 100);
  const courseCompleted = progressPct === 100;

  await Enrollment.updateOne(
    { _id: enrollment._id },
    {
      $set: {
        progressPct,
        status: courseCompleted ? "completed" : "active",
        completedAt: courseCompleted ? (updated.completedAt ?? new Date()) : null,
      },
    },
  );

  if (courseCompleted && !wasCompleted) {
    const course = await Course.findById(courseId).select("title slug").lean();
    await notify({
      userId,
      type: "course-completed",
      title: `You completed "${course?.title ?? "a course"}"!`,
      body: "Your certificate is ready in your dashboard.",
      href: "/dashboard/certificates",
    });
    await recordAudit({
      actorId: userId,
      action: "course.completed",
      entityType: "Course",
      entityId: courseId,
    });
  }

  return {
    progressPct,
    completedLessonIds: updated.completedLessons.map(String),
    courseCompleted,
  };
}

/** Course list with enrollment state for the student dashboard. */
export async function listMyCourses(userId: string): Promise<MyCourseDTO[]> {
  await connectDB();
  const enrollments = await Enrollment.find({ userId }).sort({ updatedAt: -1 }).lean();
  if (enrollments.length === 0) return [];

  const courseIds = enrollments.map((e) => e.courseId);
  const [courses, lessons] = await Promise.all([
    Course.find({ _id: { $in: courseIds } }).populate("creatorId").lean(),
    Lesson.find({ courseId: { $in: courseIds } }).sort({ order: 1 }).select("_id courseId title").lean(),
  ]);

  const courseMap = new Map(courses.map((c) => [String(c._id), c]));

  return enrollments.flatMap((enrollment) => {
    const course = courseMap.get(String(enrollment.courseId));
    if (!course) return [];
    const completed = new Set(enrollment.completedLessons.map(String));
    const nextLesson =
      lessons.find(
        (lesson) => String(lesson.courseId) === String(course._id) && !completed.has(String(lesson._id)),
      ) ?? null;
    const creator = course.creatorId as unknown as {
      _id: Types.ObjectId;
      name: string;
      slug: string | null;
      avatar: string;
      headline: string;
    };
    return [
      {
        enrollment: mapEnrollment(enrollment),
        course: {
          id: String(course._id),
          title: course.title,
          slug: course.slug,
          subtitle: course.subtitle,
          image: course.image,
          category: course.category,
          level: course.level,
          priceCents: course.priceCents,
          currency: course.currency,
          ratingAvg: course.ratingAvg,
          ratingCount: course.ratingCount,
          enrollmentCount: course.enrollmentCount,
          lessonCount: course.lessonCount,
          durationMinutes: course.durationMinutes,
          creator: {
            id: String(creator._id),
            name: creator.name,
            slug: creator.slug ?? null,
            avatar: creator.avatar,
            headline: creator.headline,
          },
        },
        nextLesson: nextLesson ? { id: String(nextLesson._id), title: nextLesson.title } : null,
      },
    ];
  });
}

export type DashboardStats = {
  enrolled: number;
  inProgress: number;
  completed: number;
  minutesLearned: number;
  reviewsWritten: number;
};

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  await connectDB();
  const enrollments = await Enrollment.find({ userId }).lean();
  const completedLessonIds = enrollments.flatMap((e) => e.completedLessons);
  const minutes = await Lesson.aggregate<{ _id: null; total: number }>([
    { $match: { _id: { $in: completedLessonIds } } },
    { $group: { _id: null, total: { $sum: "$durationMinutes" } } },
  ]);
  return {
    enrolled: enrollments.length,
    inProgress: enrollments.filter((e) => e.status === "active" && e.progressPct > 0).length,
    completed: enrollments.filter((e) => e.status === "completed").length,
    minutesLearned: minutes[0]?.total ?? 0,
    reviewsWritten: await Review.countDocuments({ userId }),
  };
}

export type CertificateDTO = {
  enrollmentId: string;
  courseTitle: string;
  courseSlug: string;
  completedAt: Date;
  learnerName: string;
};

export async function listMyCertificates(
  userId: string,
  learnerName: string,
): Promise<CertificateDTO[]> {
  await connectDB();
  const enrollments = await Enrollment.find({ userId, status: "completed" }).lean();
  const courses = await Course.find({ _id: { $in: enrollments.map((e) => e.courseId) } })
    .select("title slug")
    .lean();
  const courseMap = new Map(courses.map((c) => [String(c._id), c]));
  return enrollments.flatMap((enrollment) => {
    const course = courseMap.get(String(enrollment.courseId));
    if (!course || !enrollment.completedAt) return [];
    return [
      {
        enrollmentId: String(enrollment._id),
        courseTitle: course.title,
        courseSlug: course.slug,
        completedAt: enrollment.completedAt,
        learnerName,
      },
    ];
  });
}

export type LearningView = {
  course: {
    id: string;
    title: string;
    slug: string;
    creatorName: string;
  };
  curriculum: ModuleWithLessons[];
  enrollment: EnrollmentDTO | null;
  canLearn: boolean;
};

export async function getLearningView(
  userId: string | null,
  role: string,
  slug: string,
): Promise<LearningView | null> {
  await connectDB();
  const course = await Course.findOne({ slug, status: "published" })
    .populate("creatorId", "name")
    .lean();
  if (!course) return null;
  const creator = course.creatorId as unknown as { name: string };
  const courseId = String(course._id);
  let enrollment: EnrollmentDTO | null = null;
  let canLearn =
    role === "admin" ||
    String((creator as unknown as { _id?: Types.ObjectId })?._id ?? "") === userId;

  if (userId) {
    const doc = await Enrollment.findOne({ userId, courseId }).lean();
    if (doc) {
      enrollment = mapEnrollment(doc);
      canLearn = true;
    }
  }

  return {
    course: {
      id: courseId,
      title: course.title,
      slug: course.slug,
      creatorName: creator?.name ?? "",
    },
    curriculum: await getCurriculum(courseId),
    enrollment,
    canLearn,
  };
}

/**
 * Fulfil an order paid through an external provider (e.g. a Stripe webhook).
 * Idempotent: replaying the same event never double-enrolls or double-counts.
 */
export async function fulfillExternalOrder(input: {
  userId: string;
  courseId: string;
  provider: string;
  providerRef: string;
  amountCents: number;
  currency?: string;
}): Promise<{ enrolled: boolean }> {
  await connectDB();
  const course = await Course.findById(input.courseId).lean();
  if (!course) throw new Error("Course not found.");

  const existingOrder = await Order.findOne({
    provider: input.provider,
    providerRef: input.providerRef,
  });
  if (existingOrder?.status === "paid") return { enrolled: false };

  if (existingOrder) {
    existingOrder.status = "paid";
    existingOrder.paidAt = new Date();
    await existingOrder.save();
  } else {
    await Order.create({
      userId: input.userId,
      courseId: input.courseId,
      amountCents: input.amountCents,
      currency: input.currency ?? course.currency,
      status: "paid",
      provider: input.provider,
      providerRef: input.providerRef,
      paidAt: new Date(),
    });
  }

  const existingEnrollment = await Enrollment.findOne({
    userId: input.userId,
    courseId: input.courseId,
  }).lean();
  if (existingEnrollment) return { enrolled: false };

  await Enrollment.create({ userId: input.userId, courseId: input.courseId });
  await incrementEnrollmentCount(input.courseId);
  await notify({
    userId: input.userId,
    type: "enrollment",
    title: `You're enrolled in "${course.title}"`,
    body: "Your payment was confirmed. Start learning today.",
    href: `/courses/${course.slug}/lessons`,
  });
  await recordAudit({
    actorId: null,
    action: "order.fulfilled",
    entityType: "Course",
    entityId: input.courseId,
    meta: { provider: input.provider, providerRef: input.providerRef },
  });
  return { enrolled: true };
}

export type OrderSummaryDTO = {
  id: string;
  amountCents: number;
  currency: string;
  status: string;
  provider: string;
  paidAt: Date | null;
  course: { title: string; slug: string; image: string };
};

export async function getOrderSummary(
  orderId: string,
  userId: string,
): Promise<OrderSummaryDTO | null> {
  await connectDB();
  if (!/^[a-f\d]{24}$/i.test(orderId)) return null;
  const order = await Order.findOne({ _id: orderId, userId }).lean();
  if (!order) return null;
  const course = await Course.findById(order.courseId).select("title slug image").lean();
  if (!course) return null;
  return {
    id: String(order._id),
    amountCents: order.amountCents,
    currency: order.currency,
    status: order.status,
    provider: order.provider,
    paidAt: order.paidAt,
    course: { title: course.title, slug: course.slug, image: course.image },
  };
}

export async function getCertificate(
  userId: string,
  enrollmentId: string,
  learnerName: string,
): Promise<CertificateDTO | null> {
  await connectDB();
  if (!/^[a-f\d]{24}$/i.test(enrollmentId)) return null;
  const enrollment = await Enrollment.findOne({
    _id: enrollmentId,
    userId,
    status: "completed",
  }).lean();
  if (!enrollment || !enrollment.completedAt) return null;
  const course = await Course.findById(enrollment.courseId).select("title slug").lean();
  if (!course) return null;
  return {
    enrollmentId: String(enrollment._id),
    courseTitle: course.title,
    courseSlug: course.slug,
    completedAt: enrollment.completedAt,
    learnerName,
  };
}
