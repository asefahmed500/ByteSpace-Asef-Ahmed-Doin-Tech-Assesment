import Header from "@/components/Header";
import CourseHero from "@/components/CourseHero";
import CourseTabs, { type CourseTab } from "@/components/CourseTabs";
import CourseSidebar from "@/components/CourseSidebar";
import type { CoursePageData } from "@/lib/services/course-page";
import type { SessionUser } from "@/lib/auth/session";

/**
 * Shared skeleton for the course About / Lessons / Reviews pages.
 * The enroll card anchors at page y=416 on desktop, level with the hero.
 */
export default function CoursePageShell({
  data,
  user,
  tab,
  children,
}: {
  data: CoursePageData;
  user: SessionUser | null;
  tab: CourseTab;
  children: React.ReactNode;
}) {
  const { course, curriculum, access } = data;
  const previewLesson = curriculum.flatMap((mod) => mod.lessons).find((lesson) => lesson.isPreview);

  return (
    <>
      {/* Full-width blue hero backdrop */}
      <div className="absolute inset-x-0 top-0 hidden h-[957px] bg-persian min-[1080px]:block" aria-hidden>
        <div className="bg-blueprint absolute inset-0" />
      </div>

      <Header />

      <div className="relative z-[1] mx-auto w-full max-w-[1440px] px-6 min-[1440px]:px-[120px]">
        <div className="grid grid-cols-1 min-[1080px]:grid-cols-[minmax(0,723px)_minmax(340px,412px)] min-[1080px]:gap-[63px]">
          {/* Left column: hero + tabbed content */}
          <div className="min-w-0">
            <CourseHero course={course} previewLessonId={previewLesson?.id} />
            <section className="bg-white pb-16 pt-14 min-[1080px]:pt-[62px]">
              <CourseTabs slug={course.slug} tab={tab} />
              <div className="mt-10 flex flex-col gap-6">{children}</div>
            </section>
          </div>

          {/* Right column: enroll card */}
          <aside className="relative mt-12 min-[1080px]:mt-0 min-[1080px]:pt-[416px]">
            <CourseSidebar
              course={course}
              curriculum={curriculum}
              access={access}
              user={user}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
