import { getCourseBySlug, getCurriculum } from "./courses";
import { getCourseAccess, type CourseAccess } from "./enrollments";
import type { ModuleWithLessons } from "./courses";
import type { CourseDetailDTO } from "./courses";
import type { SessionUser } from "@/lib/auth/session";

export type CoursePageData = {
  course: CourseDetailDTO;
  curriculum: ModuleWithLessons[];
  access: CourseAccess | null;
};

/** Shared data loader for the public course About / Lessons / Reviews pages. */
export async function loadCoursePage(
  slug: string,
  user: SessionUser | null,
): Promise<CoursePageData | null> {
  const course = await getCourseBySlug(slug);
  if (!course) return null;
  const [curriculum, access] = await Promise.all([
    getCurriculum(course.id),
    user ? getCourseAccess(user.id, course.id, user.role) : Promise.resolve(null),
  ]);
  return { course, curriculum, access };
}
