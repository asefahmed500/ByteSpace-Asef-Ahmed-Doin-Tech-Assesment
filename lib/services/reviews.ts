import { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { Course, Enrollment, Review } from "@/lib/db/models";
import type { UserAttrs } from "@/lib/db/models/user";
import { notify } from "./notifications";
import { recordAudit } from "./audit";

export type ReviewDTO = {
  id: string;
  rating: number;
  text: string;
  createdAt: Date;
  user: { id: string; name: string; avatar: string; headline: string };
};

export type ReviewSummary = {
  avg: number;
  total: number;
  distribution: { stars: number; count: number; pct: number }[];
};

export type ReviewListResult = {
  items: ReviewDTO[];
  total: number;
  page: number;
  pageCount: number;
};

const REVIEWS_PER_PAGE = 5;

export async function getReviewSummary(courseId: string): Promise<ReviewSummary> {
  await connectDB();
  if (!Types.ObjectId.isValid(courseId)) return { avg: 0, total: 0, distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0, pct: 0 })) };
  const rows = await Review.aggregate<{ _id: number; count: number }>([
    { $match: { courseId: new Types.ObjectId(courseId) } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);

  const counts = new Map(rows.map((row) => [row._id, row.count]));
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const weighted = rows.reduce((sum, row) => sum + row._id * row.count, 0);
  return {
    avg: total === 0 ? 0 : Math.round((weighted / total) * 10) / 10,
    total,
    distribution: [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts.get(stars) ?? 0,
      pct: total === 0 ? 0 : Math.round(((counts.get(stars) ?? 0) / total) * 100),
    })),
  };
}

export async function listCourseReviews(
  courseId: string,
  options: { stars?: number; page?: number } = {},
): Promise<ReviewListResult> {
  await connectDB();
  const page = Math.max(1, options.page ?? 1);
  const filter: Record<string, unknown> = { courseId };
  if (options.stars && options.stars >= 1 && options.stars <= 5) filter.rating = options.stars;

  const [docs, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * REVIEWS_PER_PAGE)
      .limit(REVIEWS_PER_PAGE)
      .populate("userId", "name avatar headline")
      .lean(),
    Review.countDocuments(filter),
  ]);

  return {
    items: docs.flatMap((doc) => {
      const user = doc.userId as unknown as UserAttrs & { _id: Types.ObjectId };
      if (!user) return [];
      return [
        {
          id: String(doc._id),
          rating: doc.rating,
          text: doc.text,
          createdAt: doc.createdAt,
          user: {
            id: String(user._id),
            name: user.name,
            avatar: user.avatar,
            headline: user.headline,
          },
        },
      ];
    }),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / REVIEWS_PER_PAGE)),
  };
}

export async function getUserReview(userId: string, courseId: string): Promise<ReviewDTO | null> {
  await connectDB();
  const doc = await Review.findOne({ userId, courseId }).populate("userId", "name avatar headline").lean();
  if (!doc) return null;
  const user = doc.userId as unknown as UserAttrs & { _id: Types.ObjectId };
  return {
    id: String(doc._id),
    rating: doc.rating,
    text: doc.text,
    createdAt: doc.createdAt,
    user: { id: String(user._id), name: user.name, avatar: user.avatar, headline: user.headline },
  };
}

async function recalcCourseRating(courseId: string): Promise<void> {
  const rows = await Review.aggregate<{ avg: number; count: number }>([
    { $match: { courseId: new Types.ObjectId(courseId) } },
    { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  await Course.updateOne(
    { _id: courseId },
    {
      $set: {
        ratingAvg: rows[0] ? Math.round(rows[0].avg * 10) / 10 : 0,
        ratingCount: rows[0]?.count ?? 0,
      },
    },
  );
}

/** Enrolled learners can write or update one review per course. */
export async function upsertReview(
  userId: string,
  courseId: string,
  input: { rating: number; text: string },
): Promise<void> {
  await connectDB();
  const enrollment = await Enrollment.findOne({ userId, courseId }).select("_id").lean();
  if (!enrollment) throw new Error("You need to enroll in this course before reviewing it.");

  await Review.findOneAndUpdate(
    { userId, courseId },
    { $set: { rating: input.rating, text: input.text } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true },
  );
  await recalcCourseRating(courseId);

  const course = await Course.findById(courseId).select("title slug creatorId").lean();
  if (course && String(course.creatorId) !== userId) {
    await notify({
      userId: String(course.creatorId),
      type: "review",
      title: `New ${input.rating}-star review on "${course.title}"`,
      body: input.text.slice(0, 140),
      href: `/courses/${course.slug}/reviews`,
    });
  }
  await recordAudit({
    actorId: userId,
    action: "review.upsert",
    entityType: "Course",
    entityId: courseId,
    meta: { rating: input.rating },
  });
}

export async function deleteReview(
  actor: { id: string; role: string },
  reviewId: string,
): Promise<void> {
  await connectDB();
  const review = await Review.findById(reviewId).lean();
  if (!review) throw new Error("Review not found.");
  if (actor.role !== "admin" && String(review.userId) !== actor.id) {
    throw new Error("You do not have permission to delete this review.");
  }
  await Review.deleteOne({ _id: reviewId });
  await recalcCourseRating(String(review.courseId));
  await recordAudit({
    actorId: actor.id,
    action: "review.delete",
    entityType: "Review",
    entityId: reviewId,
  });
}

export type TestimonialDTO = {
  name: string;
  role: string;
  avatar: string;
  quote: string;
  rating: number;
};

/** Real testimonials drawn from highly rated course reviews. */
export async function getTopTestimonials(limit = 3): Promise<TestimonialDTO[]> {
  await connectDB();
  const docs = await Review.find({ rating: { $gte: 4 } })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .populate("userId", "name avatar headline")
    .lean();
  return docs.flatMap((doc) => {
    const user = doc.userId as unknown as UserAttrs & { _id: Types.ObjectId };
    if (!user) return [];
    return [
      {
        name: user.name,
        role: user.headline || "ByteSpace learner",
        avatar: user.avatar,
        quote: doc.text,
        rating: doc.rating,
      },
    ];
  });
}
