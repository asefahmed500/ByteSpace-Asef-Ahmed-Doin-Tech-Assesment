import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SectionHeader from "@/components/layout/SectionHeader";
import { CourseForm } from "@/components/studio/CourseForm";
import { AddModuleForm, EditModuleForm } from "@/components/studio/ModuleForms";
import { AddLessonForm, EditLessonForm } from "@/components/studio/LessonForms";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireRole } from "@/lib/auth/session";
import { getCourseForManage, getCurriculum } from "@/lib/services/courses";
import {
  deleteLessonAction,
  deleteModuleAction,
  setCourseStatusAction,
} from "@/lib/actions/studio";

export const metadata: Metadata = { title: "Manage Course — ByteSpace Studio" };

const statusStyles: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-sg-100 text-sg-700",
};

export default async function ManageCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole(["creator", "admin"], "/studio");
  const course = await getCourseForManage(id, { id: user.id, role: user.role });
  if (!course) notFound();
  const curriculum = await getCurriculum(course.id);

  return (
    <div className="flex flex-col">
      <SectionHeader
        title={course.title}
        subtitle={`${course.category} · ${course.level} · ${formatStatus(course.status)}`}
        actions={
          <>
            {course.status === "published" ? (
              <Link
                href={`/courses/${course.slug}`}
                className="text-[15px] font-medium text-persian hover:underline"
              >
                View public page
              </Link>
            ) : null}
            <Link
              href="/studio"
              className="text-[15px] font-medium text-persian hover:underline"
            >
              ← Back to studio
            </Link>
          </>
        }
      />
      {/* Publishing controls */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-sg-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <span className="text-[14px] font-medium text-sg-700">Status</span>
          <span
            className={`rounded-full px-3 py-1 text-[12px] font-medium capitalize ${statusStyles[course.status]}`}
          >
            {course.status}
          </span>
          <span className="text-[13px] text-sg-400">
            {course.lessonCount} lessons · {course.enrollmentCount} students
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {course.status !== "published" ? (
            <form action={setCourseStatusAction.bind(null, course.id, "published")}>
              <SubmitButton
                className="flex h-[38px] items-center rounded-[19px] bg-electric px-4 text-[14px] font-medium text-sg-950 disabled:opacity-60"
                pendingLabel="Publishing…"
              >
                Publish
              </SubmitButton>
            </form>
          ) : (
            <form action={setCourseStatusAction.bind(null, course.id, "draft")}>
              <SubmitButton
                className="flex h-[38px] items-center rounded-[19px] border border-sg-200 px-4 text-[14px] font-medium text-sg-700 disabled:opacity-60"
                pendingLabel="Updating…"
              >
                Unpublish
              </SubmitButton>
            </form>
          )}
          {course.status !== "archived" ? (
            <form action={setCourseStatusAction.bind(null, course.id, "archived")}>
              <SubmitButton
                className="flex h-[38px] items-center rounded-[19px] border border-red-200 px-4 text-[14px] font-medium text-red-600 disabled:opacity-60"
                pendingLabel="Archiving…"
              >
                Archive
              </SubmitButton>
            </form>
          ) : null}
        </div>
      </section>

      <div className="mt-8 max-w-[900px]">
        <CourseForm mode="edit" course={course} />
      </div>

      {/* Curriculum */}
      <section className="mt-10 flex max-w-[900px] flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-poppins text-[22px] font-semibold text-sg-950">Curriculum</h2>
          <span className="text-[13px] text-sg-400">
            {curriculum.length} modules · {course.lessonCount} lessons
          </span>
        </div>

        {curriculum.map((mod) => (
          <div key={mod.id} className="flex flex-col gap-4 rounded-2xl border border-sg-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-[17px] font-medium text-sg-950">{mod.title}</h3>
                {mod.description ? (
                  <p className="text-[14px] leading-[1.6] text-sg-700">{mod.description}</p>
                ) : null}
              </div>
              <form action={deleteModuleAction.bind(null, mod.id, course.id)}>
                <SubmitButton
                  className="text-[13px] font-medium text-red-600 hover:underline disabled:opacity-60"
                  pendingLabel="Deleting…"
                >
                  Delete module
                </SubmitButton>
              </form>
            </div>

            {mod.lessons.length > 0 ? (
              <ul className="flex flex-col divide-y divide-sg-100 rounded-xl border border-sg-100">
                {mod.lessons.map((lesson, index) => (
                  <li key={lesson.id} className="flex flex-col gap-2 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[14px] text-sg-950">
                        <span className="flex size-6 items-center justify-center rounded-full bg-sg-50 text-[11px] text-sg-700">
                          {index + 1}
                        </span>
                        <span className="font-medium">{lesson.title}</span>
                        <span className="text-[12px] text-sg-400">
                          {lesson.durationMinutes} mins
                        </span>
                        {lesson.isPreview ? (
                          <span className="rounded-full bg-electric/40 px-2 py-0.5 text-[10px] font-medium text-sg-950">
                            Preview
                          </span>
                        ) : null}
                      </span>
                      <form action={deleteLessonAction.bind(null, lesson.id, course.id)}>
                        <SubmitButton
                          className="text-[12px] font-medium text-red-600 hover:underline disabled:opacity-60"
                          pendingLabel="Deleting…"
                        >
                          Delete
                        </SubmitButton>
                      </form>
                    </div>
                    <EditLessonForm lesson={lesson} courseId={course.id} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-sg-400">No lessons in this module yet.</p>
            )}

            <AddLessonForm courseId={course.id} moduleId={mod.id} />

            <details className="text-[14px]">
              <summary className="cursor-pointer font-medium text-sg-700">Edit module details</summary>
              <div className="mt-3">
                <EditModuleForm
                  moduleId={mod.id}
                  courseId={course.id}
                  title={mod.title}
                  description={mod.description}
                />
              </div>
            </details>
          </div>
        ))}

        <AddModuleForm courseId={course.id} />
      </section>
    </div>
  );
}

function formatStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
