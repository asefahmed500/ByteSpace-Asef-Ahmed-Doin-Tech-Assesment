import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { connectDB, disconnectDB } from "@/lib/db/connect";
import { clearDatabase } from "../helpers/db";
import {
  authenticate,
  changePassword,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from "@/lib/services/users";
import { Session, User } from "@/lib/db/models";
import { verifyPassword } from "@/lib/auth/password";

beforeAll(async () => {
  await connectDB();
});
afterAll(async () => {
  await disconnectDB();
});
beforeEach(async () => {
  await clearDatabase();
});

describe("user service", () => {
  it("registers users with hashed passwords and rejects duplicates", async () => {
    const user = await registerUser({
      name: "Jamie",
      email: "Jamie@Example.com",
      password: "Secret123",
    });
    expect(user.email).toBe("jamie@example.com");

    const stored = await User.findById(user.id).select("+passwordHash").lean();
    expect(stored?.passwordHash).not.toContain("Secret123");
    expect(await verifyPassword("Secret123", stored!.passwordHash)).toBe(true);

    await expect(
      registerUser({ name: "Jamie", email: "jamie@example.com", password: "Secret123" }),
    ).rejects.toThrow(/already exists/i);
  });

  it("authenticates valid credentials and blocks bad or suspended accounts", async () => {
    await registerUser({ name: "Sam", email: "sam@example.com", password: "Secret123" });

    await expect(authenticate("sam@example.com", "wrong")).rejects.toThrow(/invalid/i);
    await expect(authenticate("missing@example.com", "wrong")).rejects.toThrow(/invalid/i);

    const ok = await authenticate("sam@example.com", "Secret123");
    expect(ok.name).toBe("Sam");

    await User.updateOne({ _id: ok.id }, { $set: { status: "suspended" } });
    await expect(authenticate("sam@example.com", "Secret123")).rejects.toThrow(/suspended/i);
  });

  it("changes passwords only with the correct current password", async () => {
    const user = await registerUser({ name: "A", email: "a@example.com", password: "Secret123" });

    await expect(changePassword(user.id, "nope", "NewSecret1")).rejects.toThrow(/incorrect/i);
    await changePassword(user.id, "Secret123", "NewSecret1");
    await expect(authenticate("a@example.com", "NewSecret1")).resolves.toBeTruthy();
  });

  it("resets passwords with a single-use token and revokes sessions", async () => {
    const user = await registerUser({ name: "R", email: "r@example.com", password: "Secret123" });
    await Session.create({
      userId: user.id,
      tokenHash: "hash",
      expiresAt: new Date(Date.now() + 60_000),
    });

    const requested = await requestPasswordReset("r@example.com");
    expect(requested.sent).toBe(true);
    expect(requested.devToken).toBeTruthy();

    // Unknown emails get the same generic answer.
    const unknown = await requestPasswordReset("nobody@example.com");
    expect(unknown.sent).toBe(false);

    await resetPassword(requested.devToken!, "BrandNew1");
    expect(await Session.countDocuments({ userId: user.id })).toBe(0);
    await expect(authenticate("r@example.com", "BrandNew1")).resolves.toBeTruthy();
    await expect(resetPassword(requested.devToken!, "AnotherOne1")).rejects.toThrow(
      /invalid or has expired/i,
    );
  });
});
