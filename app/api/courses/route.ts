import { listCourses } from "@/lib/services/courses";
import { courseFilterSchema } from "@/lib/validation/schemas";
import { fail, ok, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

/** GET /api/courses?q=&category=&level=&sort=&page= */
export async function GET(request: Request) {
  try {
    const sp = new URL(request.url).searchParams;
    const parsed = courseFilterSchema.safeParse({
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      level: sp.get("level") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
    });
    if (!parsed.success) return fail("Invalid query parameters.", 422, parsed.error.issues);

    const result = await listCourses(parsed.data);
    return ok(result);
  } catch (error) {
    console.error("[api/courses] GET failed", error);
    return serverError();
  }
}
