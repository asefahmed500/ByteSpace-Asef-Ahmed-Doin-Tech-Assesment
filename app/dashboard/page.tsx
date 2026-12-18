import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { getDashboardStats, listMyCourses } from "@/lib/services/enrollments";
import { requireUser } from "@/lib/auth/session";
import { formatDuration } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Dashboard — ByteSpace" };

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const [stats, myCourses] = await Promise.all([
    getDashboardStats(user.id),
    listMyCourses(user.id),
  ]);

  const statCards = [
    { label: "Enrolled courses", value: stats.enrolled },
    { label: "In progress", value: stats.inProgress },
    { label: "Completed", value: stats.completed },
    { label: "Minutes learned", value: stats.minutesLearned },
    { label: "Reviews written", value: stats.reviewsWritten },
  ];

  return (
    <div className="flex flex-col">
      <SectionHeader
        title={`Welcome back, ${user.name.split(" ")[0]}`}
        subtitle="Pick up where you left off, track your progress, and keep learning."
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1 rounded-2xl border border-sg-200 bg-white p-5"
          >
            <span className="font-poppins text-[28px] leading-[1.2] font-semibold text-sg-950">
              {stat.value}
            </span>
            <span className="text-[13px] leading-[1.4] text-sg-700">{stat.label}</span>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-poppins text-[24px] font-semibold tracking-[-0.01em] text-sg-950">
          Continue learning
        </h2>
        <Link
          href="/courses"
          className="text-[15px] font-medium text-persian hover:underline"
        >
          Browse all courses
        </Link>
      </div>

      {myCourses.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {myCourses.map(({ course, enrollment, nextLesson }) => (
            <article
              key={enrollment.id}
              className="flex flex-col overflow-hidden rounded-[24px] border border-sg-200 bg-white"
            >
              <div className="relative h-[140px] bg-[#443131]">
                <Image src={course.image} alt="" fill sizes="400px" className="object-cover p-2" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="font-poppins text-[18px] leading-[1.3] font-semibold text-sg-950">
                  <Link href={`/courses/${course.slug}`} className="hover:text-persian">
                    {course.title}
                  </Link>
                </h3>
                <p className="text-[13px] text-sg-400">
                  {course.lessonCount} lessons · {formatDuration(course.durationMinutes)}
                </p>

                <div className="mt-auto flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13px] font-medium text-sg-700">
                    <span>
                      {enrollment.status === "completed" ? "Completed" : "Progress"}
                    </span>
                    <span>{enrollment.progressPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-sg-100">
                    <div
                      className="h-2 rounded-full bg-electric"
                      style={{ width: `${enrollment.progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between gap-3">
                  {enrollment.status === "completed" ? (
                    <Link
                      href="/dashboard/certificates"
                      className="flex h-[40px] items-center rounded-[20px] bg-electric px-4 text-[14px] font-medium text-sg-950"
                    >
                      View certificate
                    </Link>
                  ) : (
                    <Link
                      href={
                        nextLesson
                          ? `/learn/${course.slug}/${nextLesson.id}`
                          : `/learn/${course.slug}`
                      }
                      className="flex h-[40px] items-center rounded-[20px] bg-electric px-4 text-[14px] font-medium text-sg-950"
                    >
                      Continue
                    </Link>
                  )}
                  <Link
                    href={`/courses/${course.slug}/lessons`}
                    className="text-[13px] font-medium text-persian hover:underline"
                  >
                    Curriculum
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-[24px] border border-sg-200 bg-sg-50 p-10 text-center">
          <p className="text-[16px] leading-[1.6] text-sg-700">
            You have not enrolled in any courses yet.
          </p>
          <Link
            href="/courses"
            className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
          >
            Explore courses
          </Link>
        </div>
      )}
    </div>
  );
}
