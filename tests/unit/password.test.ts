import { describe, expect, it } from "vitest";
import { hashPassword, passwordIssues, verifyPassword } from "@/lib/auth/password";

describe("password hashing", () => {
  it("hashes and verifies a password", async () => {
    const hash = await hashPassword("CorrectHorse1");
    expect(hash).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    await expect(verifyPassword("CorrectHorse1", hash)).resolves.toBe(true);
  });

  it("rejects the wrong password", async () => {
    const hash = await hashPassword("CorrectHorse1");
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("uses a fresh salt for every hash", async () => {
    const a = await hashPassword("same-password1");
    const b = await hashPassword("same-password1");
    expect(a).not.toBe(b);
  });

  it("rejects malformed stored hashes", async () => {
    await expect(verifyPassword("x", "not-a-hash")).resolves.toBe(false);
    await expect(verifyPassword("x", "bcrypt$aa$bb")).resolves.toBe(false);
  });

  it("reports password policy issues", () => {
    expect(passwordIssues("short")).toEqual([
      "Be at least 8 characters long.",
      "Contain at least one number.",
    ]);
    expect(passwordIssues("GoodPass1")).toEqual([]);
  });
});
