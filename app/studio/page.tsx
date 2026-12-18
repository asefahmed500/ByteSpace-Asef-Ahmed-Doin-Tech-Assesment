import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { requireRole } from "@/lib/auth/session";
import { listCoursesForCreator } from "@/lib/services/courses";
import { formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Creator Studio — ByteSpace" };

const statusStyles: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-sg-100 text-sg-700",
};

export default async function StudioPage() {
  const user = await requireRole(["creator", "admin"], "/studio");
  const courses = await listCoursesForCreator(user.id);

  const published = courses.filter((course) => course.status === "published").length;
  const students = courses.reduce((sum, course) => sum + course.studentCount, 0);
  const revenue = courses.reduce((sum, course) => sum + course.revenueCents, 0);

  const stats = [
    { label: "Courses", value: courses.length },
    { label: "Published", value: published },
    { label: "Students", value: students },
    { label: "Revenue", value: formatPrice(revenue) },
  ];

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Creator Studio"
        subtitle="Create courses, manage your curriculum, and publish when you're ready."
        actions={
          <Link
            href="/studio/courses/new"
            className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
          >
            + New course
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-sg-200 bg-white p-5">
            <p className="font-poppins text-[26px] font-semibold text-sg-950">{stat.value}</p>
            <p className="text-[13px] text-sg-700">{stat.label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 font-poppins text-[22px] font-semibold text-sg-950">Your courses</h2>

      {courses.length > 0 ? (
        <div className="mt-4 flex flex-col gap-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-sg-200 bg-white p-4 sm:flex-nowrap"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={course.image}
                alt=""
                width={96}
                height={64}
                className="h-16 w-24 shrink-0 rounded-xl bg-[#443131] object-cover p-1"
              />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[16px] font-medium text-sg-950">{course.title}</h3>
                <p className="text-[13px] text-sg-400">
                  {course.category} · {course.lessonCount} lessons ·{" "}
                  {course.studentCount} students
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[12px] font-medium capitalize ${statusStyles[course.status]}`}
              >
                {course.status}
              </span>
              <div className="flex shrink-0 items-center gap-3">
                {course.status === "published" ? (
                  <Link
                    href={`/courses/${course.slug}`}
                    className="text-[14px] font-medium text-persian hover:underline"
                  >
                    View
                  </Link>
                ) : null}
                <Link
                  href={`/studio/courses/${course.id}`}
                  className="flex h-[36px] items-center rounded-[18px] border border-sg-200 px-4 text-[13px] font-medium text-sg-700 transition-colors hover:border-sg-300"
                >
                  Manage
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-4 rounded-2xl border border-sg-200 bg-sg-50 p-10 text-center">
          <p className="text-[16px] text-sg-700">You have not created any courses yet.</p>
          <Link
            href="/studio/courses/new"
            className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
          >
            Create your first course
          </Link>
        </div>
      )}
    </div>
  );
}
