import type { CourseCardDTO } from "@/lib/services/courses";
import type { Course } from "@/components/CourseCard";

/** Map a database course onto the presentational CourseCard shape. */
export function toCourseCard(dto: CourseCardDTO, avatarStart = 0): Course {
  return {
    title: dto.title,
    by: `by ${dto.creator.name}`,
    image: dto.image,
    href: `/courses/${dto.slug}`,
    rating: dto.ratingCount > 0 ? dto.ratingAvg : undefined,
    level: dto.level,
    lessons: dto.lessonCount,
    durationMinutes: dto.durationMinutes,
    learners: dto.enrollmentCount,
    priceCents: dto.priceCents,
    currency: dto.currency,
    avatarStart,
  };
}
