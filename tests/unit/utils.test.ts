import { describe, expect, it } from "vitest";
import { formatDuration, formatPrice, timeAgo } from "@/lib/utils/format";
import { escapeRegex, slugify } from "@/lib/utils/text";
import { buildQuery, pageNumbers, parsePagination } from "@/lib/utils/pagination";
import { safeNextPath } from "@/lib/utils/redirect";

describe("format utils", () => {
  it("formats prices", () => {
    expect(formatPrice(0)).toBe("Free");
    expect(formatPrice(2500)).toBe("$25");
    expect(formatPrice(1999)).toBe("$19.99");
  });

  it("formats durations", () => {
    expect(formatDuration(45)).toBe("45 mins");
    expect(formatDuration(60)).toBe("1 hours");
    expect(formatDuration(136)).toBe("2 hours 16 mins");
  });

  it("formats relative time", () => {
    expect(timeAgo(new Date())).toMatch(/second|now/);
    expect(timeAgo(new Date(Date.now() - 86_400_000))).toBe("yesterday");
  });
});

describe("text utils", () => {
  it("slugifies titles", () => {
    expect(slugify("Build Digital Asset: A Comprehensive Guide")).toBe(
      "build-digital-asset-a-comprehensive-guide",
    );
    expect(slugify("  Héllo, Wörld!  ")).toBe("hello-world");
    expect(slugify("***")).toBe("");
  });

  it("escapes regex special characters", () => {
    expect(escapeRegex("a.b*c")).toBe("a\\.b\\*c");
  });
});

describe("pagination utils", () => {
  it("parses pages defensively", () => {
    expect(parsePagination({ page: "3" }, 9)).toEqual({ page: 3, pageSize: 9, skip: 18 });
    expect(parsePagination({ page: "-2" })).toEqual({ page: 1, pageSize: 9, skip: 0 });
    expect(parsePagination({ page: "abc" })).toEqual({ page: 1, pageSize: 9, skip: 0 });
    expect(parsePagination({})).toEqual({ page: 1, pageSize: 9, skip: 0 });
  });

  it("computes page windows", () => {
    expect(pageNumbers(1, 5)).toEqual([1, 2, 3]);
    expect(pageNumbers(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageNumbers(5, 5)).toEqual([3, 4, 5]);
  });

  it("builds URLs preserving query params", () => {
    expect(buildQuery("/courses", { q: "figma", page: "2" }, { page: 3 })).toBe(
      "/courses?q=figma&page=3",
    );
    expect(buildQuery("/courses", { q: "figma", page: "2" }, { q: undefined })).toBe(
      "/courses?page=2",
    );
  });
});

describe("redirect safety", () => {
  it("allows only same-origin paths", () => {
    expect(safeNextPath("/courses/x")).toBe("/courses/x");
    expect(safeNextPath("https://evil.example")).toBe("/dashboard");
    expect(safeNextPath("//evil.example")).toBe("/dashboard");
    expect(safeNextPath("/\\evil.example")).toBe("/dashboard");
    expect(safeNextPath(undefined)).toBe("/dashboard");
  });
});
