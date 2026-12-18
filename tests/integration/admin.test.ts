import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { connectDB, disconnectDB } from "@/lib/db/connect";
import { clearDatabase } from "../helpers/db";
import { createCourse, createUser } from "../helpers/factories";
import { getAdminStats, updateUserRole, updateUserStatus } from "@/lib/services/admin";
import { enrollFree } from "@/lib/services/enrollments";
import { User } from "@/lib/db/models";

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
beforeEach(async () => {
  await clearDatabase();
});

describe("admin service", () => {
  it("guards self-changes and requires the admin role", async () => {
    const admin = await createUser({ role: "admin" });
    const other = await createUser();
    const actor = { id: String(admin._id), role: "admin" as const };

    await expect(updateUserRole(actor, actor.id, "student")).rejects.toThrow(/own role/i);
    await expect(updateUserStatus(actor, actor.id, "suspended")).rejects.toThrow(/own account/i);
    await expect(
      updateUserRole({ id: String(other._id), role: "student" }, String(admin._id), "student"),
    ).rejects.toThrow(/admin access required/i);

    await updateUserRole(actor, String(other._id), "creator");
    const promoted = await User.findById(other._id).lean();
    expect(promoted?.role).toBe("creator");
    expect(promoted?.slug).toBeTruthy();
  });

  it("suspends accounts and aggregates real stats", async () => {
    const admin = await createUser({ role: "admin" });
    const creator = await createUser({ role: "creator" });
    const learner = await createUser();
    const course = await createCourse(creator._id, { priceCents: 0 });
    await enrollFree(String(learner._id), String(course._id));

    const actor = { id: String(admin._id), role: "admin" as const };
    await updateUserStatus(actor, String(learner._id), "suspended");
    expect((await User.findById(learner._id).lean())?.status).toBe("suspended");

    const stats = await getAdminStats();
    expect(stats.users).toBe(3);
    expect(stats.creators).toBe(1);
    expect(stats.courses).toBe(1);
    expect(stats.published).toBe(1);
    expect(stats.enrollments).toBe(1);
  });
});
