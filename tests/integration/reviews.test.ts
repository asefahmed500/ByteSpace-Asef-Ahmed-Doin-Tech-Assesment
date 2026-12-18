import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { connectDB, disconnectDB } from "@/lib/db/connect";
import { clearDatabase } from "../helpers/db";
import { createCourse, createUser } from "../helpers/factories";
import {
  deleteReview,
  getReviewSummary,
  getUserReview,
  listCourseReviews,
  upsertReview,
} from "@/lib/services/reviews";
import { enrollFree } from "@/lib/services/enrollments";
import { Course, Review } from "@/lib/db/models";

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
beforeEach(async () => {
  await clearDatabase();
});

describe("review service", () => {
  it("requires enrollment before reviewing", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id);

    await expect(
      upsertReview(String(learner._id), String(course._id), { rating: 5, text: "Great course" }),
    ).rejects.toThrow(/enroll/i);
  });

  it("creates one review per learner and keeps course aggregates in sync", async () => {
    const learner = await createUser();
    const other = await createUser();
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { priceCents: 0 });
    await enrollFree(String(learner._id), String(course._id));
    await enrollFree(String(other._id), String(course._id));

    await upsertReview(String(learner._id), String(course._id), { rating: 5, text: "Excellent" });
    await upsertReview(String(other._id), String(course._id), { rating: 3, text: "Average" });

    expect(await Review.countDocuments({ courseId: course._id })).toBe(2);
    const dbCourse = await Course.findById(course._id).lean();
    expect(dbCourse?.ratingAvg).toBe(4);
    expect(dbCourse?.ratingCount).toBe(2);

    // Updating replaces rather than duplicating.
    await upsertReview(String(learner._id), String(course._id), { rating: 1, text: "Changed my mind" });
    expect(await Review.countDocuments({ courseId: course._id })).toBe(2);
    const updated = await Course.findById(course._id).lean();
    expect(updated?.ratingAvg).toBe(2);

    const summary = await getReviewSummary(String(course._id));
    expect(summary.total).toBe(2);
    expect(summary.distribution.find((row) => row.stars === 3)?.count).toBe(1);

    const filtered = await listCourseReviews(String(course._id), { stars: 3 });
    expect(filtered.items).toHaveLength(1);

    const mine = await getUserReview(String(learner._id), String(course._id));
    expect(mine?.rating).toBe(1);
  });

  it("only allows the owner or an admin to delete a review", async () => {
    const learner = await createUser();
    const stranger = await createUser();
    const admin = await createUser({ role: "admin" });
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { priceCents: 0 });
    await enrollFree(String(learner._id), String(course._id));
    await upsertReview(String(learner._id), String(course._id), { rating: 4, text: "Good" });
    const review = await Review.findOne({ userId: learner._id }).lean();

    await expect(
      deleteReview({ id: String(stranger._id), role: "student" }, String(review?._id)),
    ).rejects.toThrow(/permission/i);

    await deleteReview({ id: String(admin._id), role: "admin" }, String(review?._id));
    expect(await Review.countDocuments()).toBe(0);
    const updated = await Course.findById(course._id).lean();
    expect(updated?.ratingCount).toBe(0);
    expect(updated?.ratingAvg).toBe(0);
  });

  it("returns an empty summary for a course without reviews", async () => {
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id);
    const summary = await getReviewSummary(String(course._id));
    expect(summary).toMatchObject({ avg: 0, total: 0 });
    expect(summary.distribution).toHaveLength(5);
  });
});
