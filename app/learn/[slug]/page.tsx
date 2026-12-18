import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getLearningView } from "@/lib/services/enrollments";

export default async function LearnCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/learn/${slug}`);
  const view = await getLearningView(user.id, user.role, slug);
  if (!view) notFound();

  const lessons = view.curriculum.flatMap((mod) => mod.lessons);
  if (lessons.length === 0) {
    return (
      <main className="relative bg-white">
        <Header />
        <div className="mx-auto flex max-w-[640px] flex-col items-center gap-4 px-6 pt-[200px] pb-24 text-center">
          <h1 className="font-poppins text-[28px] font-semibold text-sg-950">
            No lessons yet
          </h1>
          <p className="text-[16px] leading-[1.6] text-sg-700">
            {view.course.title} does not have any published lessons yet.
          </p>
          <Link
            href={`/courses/${slug}`}
            className="rounded-[24px] bg-electric px-6 py-3 text-[16px] font-medium text-sg-950"
          >
            Back to course
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

  const completed = new Set(view.enrollment?.completedLessonIds ?? []);
  const next =
    lessons.find((lesson) => lesson.id === view.enrollment?.lastLessonId) ??
    lessons.find((lesson) => !completed.has(lesson.id)) ??
    lessons[0];
  redirect(`/learn/${slug}/${next.id}`);
}
