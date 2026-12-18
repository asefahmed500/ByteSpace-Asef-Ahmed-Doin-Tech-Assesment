import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import CoursePageShell from "@/components/CoursePageShell";
import { CheckCircleIcon } from "@/components/icons";
import { getCourseBySlug } from "@/lib/services/courses";
import { loadCoursePage } from "@/lib/services/course-page";
import { getSessionUser } from "@/lib/auth/session";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return {
    title: course ? `${course.title} Lessons — ByteSpace` : "Course Lessons — ByteSpace",
  };
}

function ModuleCameraIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6.5" width="12.5" height="11" rx="2.5" stroke="#242528" strokeWidth="1.7" />
      <path
        d="M16 10.7l5-3.2v9l-5-3.2"
        stroke="#242528"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const heading =
  "font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950";

export default async function CourseLessonsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getSessionUser();
  const data = await loadCoursePage(slug, user);
  if (!data) notFound();

  const enrollment = data.access?.enrollment ?? null;
  const canLearn = data.access?.canLearn ?? false;
  const completed = new Set(enrollment?.completedLessonIds ?? []);

  return (
    <main className="relative bg-white">
      <CoursePageShell data={data} user={user} tab="lessons">
        <h2 className={heading}>Explore the Modules</h2>
        <p className="text-[16px] leading-[1.6] text-sg-700">
          Immerse yourself in the course content as we break down each module
          into comprehensive lessons, providing practical insights and hands-on
          experiences.
        </p>

        {enrollment ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-sg-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="text-[14px] leading-[1.2] font-medium text-sg-950">
                Learning Progress
              </p>
              <Link
                href={`/learn/${data.course.slug}`}
                className="text-[14px] font-medium text-persian hover:underline"
              >
                Continue learning
              </Link>
            </div>
            <p className="font-poppins text-[36px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
              {enrollment.progressPct}%
            </p>
            <div className="h-2 w-full rounded-[24px] bg-sg-100">
              <div
                className="h-2 rounded-[24px] bg-electric"
                style={{ width: `${enrollment.progressPct}%` }}
              />
            </div>
            <p className="text-[13px] text-sg-400">
              {completed.size} of {data.course.lessonCount} lessons completed
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 rounded-2xl border border-sg-200 bg-sg-50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[16px] font-medium text-sg-950">
                Enroll to track your progress
              </p>
              <p className="text-[14px] leading-[1.6] text-sg-700">
                Preview lessons are open. Enroll to unlock the full curriculum and
                save your progress.
              </p>
            </div>
            <Link
              href={
                user
                  ? `/checkout/${data.course.slug}`
                  : `/login?next=${encodeURIComponent(`/checkout/${data.course.slug}`)}`
              }
              className="flex h-[46px] shrink-0 items-center justify-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
            >
              Enroll Now
            </Link>
          </div>
        )}

        <h2 className={heading}>Lesson List</h2>
        {data.curriculum.length > 0 ? (
          <div className="flex flex-col gap-10">
            {data.curriculum.map((mod) => (
              <section key={mod.id} className="flex flex-col gap-4">
                <div className="flex items-center gap-[13px]">
                  <span className="flex size-[72px] shrink-0 items-center justify-center rounded-[24px] bg-electric">
                    <ModuleCameraIcon />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-[18px] leading-[1.2] font-medium text-sg-950">
                      {mod.title}
                    </h3>
                    {mod.description ? (
                      <p className="text-[16px] leading-[1.6] text-sg-700">{mod.description}</p>
                    ) : null}
                  </div>
                </div>

                <ul className="flex flex-col divide-y divide-sg-100 rounded-2xl border border-sg-200 bg-white">
                  {mod.lessons.map((lesson, index) => {
                    const unlocked = canLearn || lesson.isPreview;
                    const isDone = completed.has(lesson.id);
                    const inner = (
                      <>
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-medium ${
                              isDone ? "bg-electric text-sg-950" : "bg-sg-50 text-sg-700"
                            }`}
                          >
                            {isDone ? <CheckCircleIcon className="h-5 w-5" /> : index + 1}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[16px] font-medium text-sg-950">
                              {lesson.title}
                            </span>
                            <span className="block text-[13px] text-sg-400">
                              {lesson.durationMinutes} mins
                              {lesson.isPreview ? " · Free preview" : ""}
                              {isDone ? " · Completed" : ""}
                            </span>
                          </span>
                        </span>
                        <span
                          className={`flex shrink-0 items-center gap-1 text-[13px] font-medium ${
                            unlocked ? "text-persian" : "text-sg-400"
                          }`}
                        >
                          {unlocked ? "Open" : <><LockIcon /> Locked</>}
                        </span>
                      </>
                    );
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={
                            unlocked
                              ? `/learn/${data.course.slug}/${lesson.id}`
                              : `/checkout/${data.course.slug}`
                          }
                          className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-sg-50"
                        >
                          {inner}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="text-[16px] leading-[1.6] text-sg-700">
            No lessons have been published for this course yet.
          </p>
        )}

        <h2 className={heading}>Lesson Content</h2>
        <p className="text-[16px] leading-[1.6] text-sg-700">
          Engage with each lesson through video content where available, detailed
          textual explanations, and downloadable resources. Mark lessons complete
          to track your progress.
        </p>
      </CoursePageShell>

      <Footer />
    </main>
  );
}
