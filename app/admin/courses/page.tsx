import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { Pagination } from "@/components/courses/Pagination";
import { requireRole } from "@/lib/auth/session";
import { listAllCourses } from "@/lib/services/admin";
import { formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Courses — ByteSpace Admin" };

const statusStyles: Record<string, string> = {
  published: "bg-emerald-100 text-emerald-800",
  draft: "bg-amber-100 text-amber-800",
  archived: "bg-sg-100 text-sg-700",
};

export default async function AdminCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole(["admin"], "/admin/courses");
  const sp = await searchParams;
  const result = await listAllCourses({ q: sp.q, page: Number(sp.page ?? 1) });

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Courses"
        subtitle="Every course on the platform, including drafts and archived content."
        actions={
          <Link href="/admin" className="text-[15px] font-medium text-persian hover:underline">
            ← Admin overview
          </Link>
        }
      />
      <form action="/admin/courses" className="mb-6 flex max-w-[520px] items-center gap-3">
        <input
          type="search"
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Search courses by title"
          aria-label="Search courses"
          className="h-[46px] w-full rounded-full border border-sg-200 bg-white px-5 text-[15px] outline-none focus:border-persian"
        />
        <button type="submit" className="h-[46px] shrink-0 rounded-full bg-electric px-5 text-[15px] font-medium text-sg-950">
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-sg-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead className="border-b border-sg-100 text-[12px] uppercase tracking-wide text-sg-400">
            <tr>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Creator</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Students</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sg-100">
            {result.items.map((course) => (
              <tr key={course.id}>
                <td className="max-w-[260px] px-4 py-3">
                  <p className="truncate font-medium text-sg-950">{course.title}</p>
                  <p className="text-[12px] text-sg-400">{course.category}</p>
                </td>
                <td className="px-4 py-3 text-sg-700">{course.creatorName}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-medium capitalize ${statusStyles[course.status]}`}>
                    {course.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sg-700">{formatPrice(course.priceCents)}</td>
                <td className="px-4 py-3 text-sg-700">{course.enrollmentCount}</td>
                <td className="px-4 py-3 text-sg-700">
                  {course.ratingAvg > 0 ? course.ratingAvg.toFixed(1) : "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {course.status === "published" ? (
                      <Link href={`/courses/${course.slug}`} className="font-medium text-persian hover:underline">
                        View
                      </Link>
                    ) : null}
                    <Link href={`/studio/courses/${course.id}`} className="font-medium text-sg-700 hover:underline">
                      Manage
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {result.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sg-700">
                  No courses match your search.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination basePath="/admin/courses" searchParams={sp} page={result.page} pageCount={result.pageCount} />
    </div>
  );
}
