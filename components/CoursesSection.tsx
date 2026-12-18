import Link from "next/link";
import CourseCard from "./CourseCard";
import type { CourseCardDTO } from "@/lib/services/courses";
import { toCourseCard } from "@/lib/ui/course";

function Tab({ label, href, active = false }: { label: string; href: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={
        active
          ? "shrink-0 rounded-[24px] bg-electric px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-950"
          : "shrink-0 rounded-[24px] bg-sg-50 px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-700 transition-colors hover:bg-sg-100"
      }
    >
      {label}
    </Link>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export default function CoursesSection({
  courses,
  categories,
}: {
  courses: CourseCardDTO[];
  categories: { category: string; count: number }[];
}) {
  const rows = chunk(categories.slice(0, 20), 8);

  return (
    <section className="bg-white pt-[72px]" id="featured-courses">
      {/* Section heading */}
      <div className="mx-auto flex w-full max-w-[917px] flex-col items-center gap-4 px-6 text-center">
        <h2 className="font-poppins text-[clamp(30px,4vw,44px)] leading-[1.2] font-semibold tracking-[-0.01em] text-vulcan">
          Discover Your Passion, Build Your Skills
        </h2>
        <p className="text-[16px] leading-[1.6] text-sg-400 sm:text-[18px]">
          At Bytespace Courses, we bring you closer to life-changing knowledge.
          Explore a variety of courses across different fields, from technology
          to the arts, and make a difference in your career and life.
        </p>
      </div>

      {/* Category tabs */}
      <div className="mx-auto mt-[42px] flex w-full max-w-[1200px] flex-col items-center gap-[21px] px-6">
        {rows.map((row, index) => (
          <div key={index} className="flex flex-wrap items-center justify-center gap-4">
            {row.map((category) => (
              <Tab
                key={category.category}
                label={category.category}
                href={`/courses?category=${encodeURIComponent(category.category)}`}
              />
            ))}
            {index === rows.length - 1 ? (
              <Link
                href="/courses"
                className="px-1 text-[16px] leading-[1.2] font-medium text-persian hover:underline"
              >
                + More
              </Link>
            ) : null}
          </div>
        ))}
      </div>

      {/* Course grid */}
      {courses.length > 0 ? (
        <div className="mx-auto mt-[77px] grid w-full max-w-[1199px] grid-cols-1 justify-items-center gap-10 px-6 pb-[120px] sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course, i) => (
            <CourseCard key={course.id} course={toCourseCard(course, i)} avatarStart={i} />
          ))}
        </div>
      ) : (
        <div className="mx-auto mt-16 flex w-full max-w-[600px] flex-col items-center gap-4 px-6 pb-[120px] text-center">
          <p className="text-[16px] leading-[1.6] text-sg-700">
            No courses have been published yet. Check back soon, or explore the
            creator studio to publish the first course.
          </p>
          <Link
            href="/courses"
            className="rounded-[24px] bg-electric px-6 py-3 text-[16px] font-medium text-sg-950"
          >
            Browse courses
          </Link>
        </div>
      )}
    </section>
  );
}
