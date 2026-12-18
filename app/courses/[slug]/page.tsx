import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import CoursePageShell from "@/components/CoursePageShell";
import CourseCard from "@/components/CourseCard";
import { CheckCircleIcon } from "@/components/icons";
import { getCourseBySlug, getRelatedCourses } from "@/lib/services/courses";
import { loadCoursePage } from "@/lib/services/course-page";
import { getSessionUser } from "@/lib/auth/session";
import { toCourseCard } from "@/lib/ui/course";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return {
    title: course ? `${course.title} — ByteSpace` : "Course — ByteSpace",
    description: course?.subtitle || undefined,
  };
}

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getSessionUser();
  const data = await loadCoursePage(slug, user);
  if (!data) notFound();

  const related = await getRelatedCourses(data.course.id, data.course.category, 3);

  return (
    <main className="relative bg-white">
      <CoursePageShell data={data} user={user} tab="about">
        <div className="flex flex-col gap-6">
          <h2 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            Description
          </h2>
          <p className="whitespace-pre-line text-[16px] leading-[1.6] text-sg-700">
            {data.course.description ||
              "The creator has not added a description for this course yet."}
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            What you&rsquo;ll learn
          </h2>
          {data.curriculum.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {data.curriculum.map((mod) => (
                <li key={mod.id} className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-0.5 h-6 w-6 shrink-0 text-persian" />
                  <span className="text-[16px] leading-[1.6] text-sg-700">
                    <span className="font-medium text-sg-950">{mod.title}</span>
                    <span className="block text-[14px] text-sg-400">
                      {mod.lessons.length} {mod.lessons.length === 1 ? "lesson" : "lessons"}
                      {mod.lessons.length > 0
                        ? ` · ${mod.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0)} mins`
                        : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[16px] leading-[1.6] text-sg-700">
              The curriculum for this course is being prepared.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h2 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            Category
          </h2>
          <p className="text-[16px] leading-[1.6] text-sg-700">
            {data.course.category} · {data.course.level}
          </p>
        </div>
      </CoursePageShell>

      {related.length > 0 ? (
        <section className="bg-white pb-[120px] pt-4">
          <div className="mx-auto w-full max-w-[1200px] px-6">
            <h2 className="mb-10 font-poppins text-[28px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
              More Courses You May Like
            </h2>
            <div className="grid grid-cols-1 justify-items-center gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((course, i) => (
                <CourseCard key={course.id} course={toCourseCard(course, i)} avatarStart={i} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}
