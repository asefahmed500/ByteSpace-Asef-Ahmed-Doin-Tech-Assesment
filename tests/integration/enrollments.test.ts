import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { connectDB, disconnectDB } from "@/lib/db/connect";
import { clearDatabase } from "../helpers/db";
import { addLesson, createCourse, createUser } from "../helpers/factories";
import {
  enrollFree,
  fulfillExternalOrder,
  getCourseAccess,
  getDashboardStats,
  listMyCourses,
  purchaseCourse,
  setLessonCompleted,
} from "@/lib/services/enrollments";
import { Enrollment, Notification, Order } from "@/lib/db/models";

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
beforeEach(async () => {
  await clearDatabase();
});

describe("enrollment service", () => {
  it("enrolls in free courses only once and notifies the learner", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const free = await createCourse(creator._id, { priceCents: 0 });
    const paid = await createCourse(creator._id, { priceCents: 2500 });

    const enrollment = await enrollFree(String(learner._id), String(free._id));
    expect(enrollment.progressPct).toBe(0);

    const again = await enrollFree(String(learner._id), String(free._id));
    expect(again.id).toBe(enrollment.id);

    await expect(enrollFree(String(learner._id), String(paid._id))).rejects.toThrow(
      /requires payment/i,
    );

    expect(await Enrollment.countDocuments({ userId: learner._id })).toBe(1);
    expect(await Notification.countDocuments({ userId: learner._id })).toBe(1);
  });

  it("tracks lesson completion and course completion", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { priceCents: 0 });
    const { lesson: lesson1 } = await addLesson(course._id, { title: "One" });
    const { lesson: lesson2 } = await addLesson(course._id, { title: "Two" });

    await enrollFree(String(learner._id), String(course._id));

    const first = await setLessonCompleted(String(learner._id), String(course._id), String(lesson1._id), true);
    expect(first.progressPct).toBe(50);
    expect(first.courseCompleted).toBe(false);

    const second = await setLessonCompleted(String(learner._id), String(course._id), String(lesson2._id), true);
    expect(second.progressPct).toBe(100);
    expect(second.courseCompleted).toBe(true);

    const enrollment = await Enrollment.findOne({ userId: learner._id, courseId: course._id }).lean();
    expect(enrollment?.status).toBe("completed");
    expect(enrollment?.completedAt).toBeInstanceOf(Date);

    // Un-completing a lesson reopens the course.
    const reopened = await setLessonCompleted(String(learner._id), String(course._id), String(lesson2._id), false);
    expect(reopened.progressPct).toBe(50);

    await expect(
      setLessonCompleted(String(learner._id), String(course._id), "64b000000000000000000000", true),
    ).rejects.toThrow(/lesson not found/i);
  });

  it("purchases paid courses through the demo provider", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const paid = await createCourse(creator._id, { priceCents: 2500 });

    const result = await purchaseCourse(String(learner._id), String(paid._id));
    expect(result.orderId).not.toBe("");
    expect(await Order.countDocuments({ userId: learner._id, status: "paid" })).toBe(1);

    const again = await purchaseCourse(String(learner._id), String(paid._id));
    expect(again.enrollment.id).toBe(result.enrollment.id);
    expect(await Order.countDocuments({ userId: learner._id })).toBe(1);
  });

  it("fulfils external orders idempotently", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { priceCents: 4900 });

    const first = await fulfillExternalOrder({
      userId: String(learner._id),
      courseId: String(course._id),
      provider: "stripe",
      providerRef: "evt_123",
      amountCents: 4900,
    });
    expect(first.enrolled).toBe(true);

    const replay = await fulfillExternalOrder({
      userId: String(learner._id),
      courseId: String(course._id),
      provider: "stripe",
      providerRef: "evt_123",
      amountCents: 4900,
    });
    expect(replay.enrolled).toBe(false);
    expect(await Enrollment.countDocuments({ userId: learner._id })).toBe(1);
    expect(await Order.countDocuments({ providerRef: "evt_123" })).toBe(1);
  });

  it("exposes access, dashboard data and stats", async () => {
    const learner = await createUser();
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { priceCents: 0 });
    await addLesson(course._id);

    const before = await getCourseAccess(String(learner._id), String(course._id), "student");
    expect(before.enrolled).toBe(false);
    expect(before.canLearn).toBe(false);

    await enrollFree(String(learner._id), String(course._id));

    const after = await getCourseAccess(String(learner._id), String(course._id), "student");
    expect(after.enrolled).toBe(true);
    expect(after.canLearn).toBe(true);

    const mine = await listMyCourses(String(learner._id));
    expect(mine).toHaveLength(1);
    expect(mine[0].course.title).toBe("Test Course");

    const stats = await getDashboardStats(String(learner._id));
    expect(stats.enrolled).toBe(1);
  });
});
