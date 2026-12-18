import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import { CheckCircleIcon } from "@/components/icons";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { getLearningView } from "@/lib/services/enrollments";
import { setLessonCompletedAction } from "@/lib/actions/enrollments";

export const metadata: Metadata = { title: "Learning — ByteSpace" };

function BookIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 5.5A2.5 2.5 0 016.5 3H19v15.5H6.5A2.5 2.5 0 004 21V5.5z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M4 18.5A2.5 2.5 0 016.5 16H19" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 7h7M8 10.5h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default async function LessonPlayerPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const user = await requireUser(`/learn/${slug}/${lessonId}`);
  const view = await getLearningView(user.id, user.role, slug);
  if (!view) notFound();

  const allLessons = view.curriculum.flatMap((mod) => mod.lessons);
  const lesson = allLessons.find((item) => item.id === lessonId);
  if (!lesson) notFound();

  const currentModule = view.curriculum.find((mod) =>
    mod.lessons.some((item) => item.id === lessonId),
  );
  const unlocked = view.canLearn || lesson.isPreview;
  const enrollment = view.enrollment;
  const completed = new Set(enrollment?.completedLessonIds ?? []);
  const isDone = completed.has(lesson.id);
  const index = allLessons.findIndex((item) => item.id === lessonId);
  const prev = index > 0 ? allLessons[index - 1] : null;
  const next = index < allLessons.length - 1 ? allLessons[index + 1] : null;
  const progressPct = enrollment?.progressPct ?? 0;

  return (
    <main className="relative bg-white">
      <Header />

      {/* Hero band */}
      <section className="relative overflow-hidden bg-persian pb-12">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1300px] px-6 pt-[150px]">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[14px] text-sg-50/80">
            <Link href="/dashboard" className="hover:text-electric">Dashboard</Link>
            <span aria-hidden>/</span>
            <Link href={`/courses/${slug}/lessons`} className="line-clamp-1 hover:text-electric">
              {view.course.title}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-sg-50">{currentModule?.title ?? "Lesson"}</span>
          </nav>
          <h1 className="font-poppins text-[clamp(22px,3vw,32px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            {lesson.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-[14px] text-sg-50/80">
            <span>{lesson.durationMinutes} mins</span>
            <span aria-hidden>·</span>
            <span>{view.course.creatorName}</span>
            {isDone ? (
              <span className="flex items-center gap-1 rounded-full bg-electric px-3 py-1 text-[12px] font-medium text-sg-950">
                <CheckCircleIcon className="h-4 w-4" /> Completed
              </span>
            ) : null}
          </p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1300px] gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Main */}
        <div className="flex min-w-0 flex-col gap-6">
          {unlocked ? (
            <>
              {lesson.videoUrl ? (
                <video
                  controls
                  preload="metadata"
                  src={lesson.videoUrl}
                  className="aspect-video w-full rounded-[24px] bg-black"
                >
                  Your browser does not support embedded video.
                </video>
              ) : (
                <div className="relative flex aspect-[16/7] w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-[24px] bg-persian text-sg-50">
                  <div className="bg-blueprint pointer-events-none absolute inset-0 rounded-[24px]" aria-hidden />
                  <span className="relative text-electric"><BookIcon /></span>
                  <p className="relative font-poppins text-[20px] font-semibold">Reading lesson</p>
                  <p className="relative max-w-[420px] px-6 text-center text-[14px] text-sg-50/80">
                    This lesson is text-based. Read the material below and mark it
                    complete when you are done.
                  </p>
                </div>
              )}

              <article className="flex flex-col gap-4 rounded-[24px] border border-sg-200 bg-white p-6 sm:p-8">
                <h2 className="font-poppins text-[20px] font-semibold tracking-[-0.01em] text-sg-950">
                  Lesson notes
                </h2>
                {lesson.description ? (
                  <p className="text-[16px] leading-[1.6] text-sg-700">{lesson.description}</p>
                ) : null}
                <div className="whitespace-pre-line text-[16px] leading-[1.7] text-sg-700">
                  {lesson.content || "This lesson does not have written content yet."}
                </div>
              </article>

              <div className="flex flex-wrap items-center justify-between gap-4">
                {prev ? (
                  <Link
                    href={`/learn/${slug}/${prev.id}`}
                    className="flex h-[46px] items-center rounded-[24px] border border-sg-200 px-5 text-[15px] font-medium text-sg-700 transition-colors hover:border-sg-300"
                  >
                    ← Previous lesson
                  </Link>
                ) : <span />}

                {enrollment ? (
                  <form action={setLessonCompletedAction.bind(null, view.course.id, slug, lesson.id, !isDone)}>
                    <SubmitButton
                      className={
                        isDone
                          ? "flex h-[46px] items-center rounded-[24px] border border-sg-200 bg-white px-5 text-[15px] font-medium text-sg-700 transition-colors hover:border-sg-300 disabled:opacity-60"
                          : "flex h-[46px] items-center rounded-[24px] bg-electric px-5 text-[15px] font-medium text-sg-950 transition-transform hover:scale-[1.02] disabled:opacity-60"
                      }
                      pendingLabel="Saving…"
                    >
                      {isDone ? "Mark as not completed" : "Mark as completed"}
                    </SubmitButton>
                  </form>
                ) : (
                  <Link
                    href={`/checkout/${slug}`}
                    className="flex h-[46px] items-center rounded-[24px] bg-electric px-5 text-[15px] font-medium text-sg-950"
                  >
                    Enroll to save progress
                  </Link>
                )}

                {next ? (
                  <Link
                    href={`/learn/${slug}/${next.id}`}
                    className="flex h-[46px] items-center rounded-[24px] border border-sg-200 px-5 text-[15px] font-medium text-sg-700 transition-colors hover:border-sg-300"
                  >
                    Next lesson →
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="flex h-[46px] items-center rounded-[24px] border border-sg-200 px-5 text-[15px] font-medium text-sg-700"
                  >
                    Back to dashboard
                  </Link>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-5 rounded-[24px] border border-sg-200 bg-white p-10 text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-sg-50 text-sg-400">
                <LockIcon />
              </span>
              <h2 className="font-poppins text-[22px] font-semibold text-sg-950">
                This lesson is locked
              </h2>
              <p className="max-w-[420px] text-[16px] leading-[1.6] text-sg-700">
                Enroll in {view.course.title} to unlock every lesson and track your progress.
              </p>
              <Link
                href={`/checkout/${slug}`}
                className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
              >
                Enroll Now
              </Link>
            </div>
          )}
        </div>

        {/* Curriculum sidebar */}
        <aside className="flex h-fit flex-col gap-5 rounded-[24px] border border-sg-200 bg-white p-5 lg:sticky lg:top-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[14px] font-medium text-sg-700">
              <span>Course progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-sg-100">
              <div className="h-2 rounded-full bg-electric" style={{ width: `${progressPct}%` }} />
            </div>
            {enrollment ? (
              <p className="text-[12px] text-sg-400">
                {completed.size} of {allLessons.length} lessons completed
              </p>
            ) : (
              <p className="text-[12px] text-sg-400">Enroll to track your progress.</p>
            )}
          </div>

          <div className="h-px bg-sg-100" />

          <nav aria-label="Course curriculum" className="flex flex-col gap-3">
            {view.curriculum.map((mod, moduleIndex) => {
              const isCurrentModule = mod.id === currentModule?.id;
              return (
                <details key={mod.id} open={isCurrentModule || moduleIndex === 0}>
                  <summary className="cursor-pointer list-none rounded-xl px-2 py-1.5 text-[15px] font-medium text-sg-950 hover:bg-sg-50">
                    {mod.title}
                  </summary>
                  <ul className="mt-1 flex flex-col">
                    {mod.lessons.map((item) => {
                      const access = view.canLearn || item.isPreview;
                      const done = completed.has(item.id);
                      const active = item.id === lessonId;
                      const href = access
                        ? `/learn/${slug}/${item.id}`
                        : `/checkout/${slug}`;
                      return (
                        <li key={item.id}>
                          <Link
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-[14px] ${
                              active
                                ? "bg-electric/20 font-medium text-sg-950"
                                : "text-sg-700 hover:bg-sg-50"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] ${done ? "bg-electric text-sg-950" : "bg-sg-100 text-sg-700"}`}>
                                {done ? "✓" : access ? "" : <LockIcon />}
                              </span>
                              <span className="truncate">{item.title}</span>
                            </span>
                            <span className="shrink-0 text-[12px] text-sg-400">
                              {item.durationMinutes}m
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              );
            })}
          </nav>
        </aside>
      </section>
    </main>
  );
}
