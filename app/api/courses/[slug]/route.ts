import { getCourseBySlug } from "@/lib/services/courses";
import { notFound, ok, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

/** GET /api/courses/:slug */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const course = await getCourseBySlug(slug);
    if (!course) return notFound("Course not found.");
    return ok(course);
  } catch (error) {
    console.error("[api/courses/:slug] GET failed", error);
    return serverError();
  }
}
