import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { connectDB, disconnectDB } from "@/lib/db/connect";
import { clearDatabase } from "../helpers/db";
import { addLesson, createCourse, createUser } from "../helpers/factories";
import {
  createCourse as createCourseService,
  getCategoriesWithCounts,
  getCourseBySlug,
  getPlatformStats,
  listCourses,
  setCourseStatus,
  updateCourse,
} from "@/lib/services/courses";

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
beforeEach(async () => {
  await clearDatabase();
});

describe("course catalog service", () => {
  it("lists only published courses with filters, search, sort and pagination", async () => {
    const creator = await createUser({ role: "creator" });
    await createCourse(creator._id, { title: "Figma Basics", category: "Design", priceCents: 0, level: "Beginner" });
    await createCourse(creator._id, { title: "Advanced Figma", category: "Design", priceCents: 3000, level: "Advanced" });
    await createCourse(creator._id, { title: "MongoDB for Devs", category: "Development", priceCents: 2000, level: "Intermediate" });
    await createCourse(creator._id, { title: "Hidden Draft", status: "draft" });

    const all = await listCourses({});
    expect(all.total).toBe(3);
    expect(all.items.every((course) => course.slug !== "hidden-draft")).toBe(true);

    const design = await listCourses({ category: "Design" });
    expect(design.total).toBe(2);

    const advanced = await listCourses({ level: "Advanced" });
    expect(advanced.items).toHaveLength(1);
    expect(advanced.items[0].title).toBe("Advanced Figma");

    const search = await listCourses({ q: "figma" });
    expect(search.total).toBe(2);

    const sorted = await listCourses({ sort: "price-asc" });
    expect(sorted.items.map((c) => c.priceCents)).toEqual([0, 2000, 3000]);

    const page1 = await listCourses({ page: 1, pageSize: 2 });
    const page2 = await listCourses({ page: 2, pageSize: 2 });
    expect(page1.items).toHaveLength(2);
    expect(page2.items).toHaveLength(1);
    expect(page1.pageCount).toBe(2);
  });

  it("escapes search input so regex characters are literal", async () => {
    const creator = await createUser({ role: "creator" });
    await createCourse(creator._id, { title: "C++ Masterclass" });
    await createCourse(creator._id, { title: "JavaScript Basics" });
    const result = await listCourses({ q: "C++" });
    expect(result.total).toBe(1);
    expect(result.items[0].title).toBe("C++ Masterclass");
  });

  it("returns course detail with its creator and aggregates categories", async () => {
    const creator = await createUser({ name: "Ada Creator", role: "creator" });
    const course = await createCourse(creator._id, { slug: "ada-course", category: "Business" });
    const detail = await getCourseBySlug("ada-course");
    expect(detail?.creator.name).toBe("Ada Creator");

    await createCourse(creator._id, { category: "Business" });
    const categories = await getCategoriesWithCounts();
    expect(categories.find((entry) => entry.category === "Business")?.count).toBe(2);
    expect(await getCourseBySlug("missing")).toBeNull();
    expect(String(course._id)).toBe(detail?.id);
  });

  it("enforces creator ownership when editing and requires lessons to publish", async () => {
    const creator = await createUser({ role: "creator" });
    const other = await createUser({ role: "creator" });
    const actor = { id: String(creator._id), role: "creator" as const };

    const created = await createCourseService(actor, {
      title: "My New Course",
      category: "Design",
      level: "Beginner",
      priceCents: 0,
    });
    expect(created.slug).toBe("my-new-course");
    expect(created.status).toBe("draft");

    await expect(
      updateCourse(created.id, { id: String(other._id), role: "creator" }, {
        title: "Hijacked",
        category: "Design",
        level: "Beginner",
        priceCents: 0,
      }),
    ).rejects.toThrow(/permission/i);

    await expect(
      setCourseStatus(created.id, actor, "published"),
    ).rejects.toThrow(/lesson/i);

    await addLesson(created.id);
    await setCourseStatus(created.id, actor, "published");
    const published = await getCourseBySlug("my-new-course");
    expect(published).not.toBeNull();
  });

  it("reports platform stats from real documents", async () => {
    const creator = await createUser({ role: "creator" });
    const course = await createCourse(creator._id, { ratingAvg: 4.5, ratingCount: 2 });
    await addLesson(course._id);
    const stats = await getPlatformStats();
    expect(stats.courses).toBe(1);
    expect(stats.lessons).toBe(1);
    expect(stats.creators).toBe(1);
    expect(stats.avgRating).toBe(4.5);
  });
});
