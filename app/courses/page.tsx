import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CourseCard from "@/components/CourseCard";
import { CourseFilters } from "@/components/courses/CourseFilters";
import { Pagination } from "@/components/courses/Pagination";
import { getCategoriesWithCounts, listCourses } from "@/lib/services/courses";
import { courseFilterSchema } from "@/lib/validation/schemas";
import { toCourseCard } from "@/lib/ui/course";
import { tabActiveClass, tabInactiveClass } from "@/lib/ui/styles";

export const metadata: Metadata = {
  title: "Find Your Next Course — ByteSpace",
};

function ChevronDown() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden style={{ transform: "rotate(90deg)" }}>
      <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const parsed = courseFilterSchema.safeParse({
    q: sp.q,
    category: sp.category,
    level: sp.level,
    sort: sp.sort,
    page: sp.page,
  });
  const filters = parsed.success ? parsed.data : {};

  const [result, categories] = await Promise.all([
    listCourses(filters),
    getCategoriesWithCounts(),
  ]);

  const activeCategory = filters.category ?? "";

  return (
    <main className="relative bg-white">
      <Header />

      {/* Hero */}
      <section className="relative h-[360px] overflow-hidden bg-persian">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <Image
          aria-hidden
          src="/assets/ornament-left.png"
          alt=""
          width={332}
          height={332}
          className="absolute left-[-97px] top-[149px] z-[1] hidden xl:block"
        />

        <div className="relative z-[2] mx-auto flex w-full max-w-[624px] flex-col items-center gap-8 px-6 pt-[164px]">
          <h1 className="text-center font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Find Your Next Course
          </h1>
          <form action="/courses" className="flex w-full items-start gap-4">
            <label className="flex h-[52px] w-full max-w-[461px] items-center gap-2 rounded-[24px] bg-white px-6">
              <Image
                src="/assets/icon-search.svg"
                alt=""
                width={24}
                height={24}
                className="h-6 w-6 shrink-0"
              />
              <input
                type="search"
                name="q"
                defaultValue={filters.q ?? ""}
                placeholder="Search courses, topics, creators"
                aria-label="Search courses"
                className="w-full min-w-0 bg-transparent text-[16px] leading-[1.6] text-sg-950 outline-none placeholder:text-sg-400 sm:text-[18px]"
              />
            </label>
            <button
              type="submit"
              className="flex h-[48px] w-[147px] shrink-0 items-center justify-center gap-2 rounded-[24px] bg-electric text-[18px] leading-[1.2] font-medium text-sg-950 transition-transform hover:scale-[1.03] active:scale-[0.98]"
            >
              Courses
              <ChevronDown />
            </button>
          </form>
        </div>
      </section>

      {/* Category tabs */}
      <div className="mx-auto mt-[72px] flex w-full max-w-[1200px] flex-wrap items-center gap-4 px-6">
        <Link href="/courses" className={activeCategory === "" ? tabActiveClass : tabInactiveClass}>
          Featured
        </Link>
        {categories.map(({ category }) => (
          <Link
            key={category}
            href={`/courses?category=${encodeURIComponent(category)}`}
            className={activeCategory === category ? tabActiveClass : tabInactiveClass}
          >
            {category}
          </Link>
        ))}
      </div>

      {/* Filter + sort row */}
      <div className="mx-auto mt-8 w-full max-w-[1201px] px-6">
        <Suspense fallback={<div className="h-12" />}>
          <CourseFilters categories={categories} />
        </Suspense>
      </div>

      {/* Results summary */}
      <div className="mx-auto mt-10 flex w-full max-w-[1199px] items-center justify-between px-6">
        <p className="text-[16px] leading-[1.6] text-sg-700" role="status">
          {result.total} {result.total === 1 ? "course" : "courses"}
          {filters.q ? (
            <>
              {" "}for <span className="font-medium text-sg-950">&ldquo;{filters.q}&rdquo;</span>
            </>
          ) : null}
        </p>
      </div>

      {/* Course grid */}
      {result.items.length > 0 ? (
        <div className="mx-auto mt-6 grid w-full max-w-[1199px] grid-cols-1 justify-items-center gap-10 px-6 pb-[104px] sm:grid-cols-2 lg:grid-cols-3">
          {result.items.map((course, i) => (
            <CourseCard key={course.id} course={toCourseCard(course, i)} avatarStart={i} />
          ))}
        </div>
      ) : (
        <div className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-6 px-6 py-[100px] text-center">
          <span className="flex size-20 items-center justify-center rounded-full bg-sg-50 text-sg-400">
            <Image src="/assets/icon-search.svg" alt="" width={32} height={32} className="opacity-40" />
          </span>
          <h2 className="font-poppins text-[24px] font-semibold text-sg-950">
            No courses match your search
          </h2>
          <p className="text-[16px] leading-[1.6] text-sg-700">
            Try a different keyword, or clear the filters to browse everything.
          </p>
          <Link
            href="/courses"
            className="rounded-[24px] bg-electric px-6 py-3 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
          >
            Browse all courses
          </Link>
        </div>
      )}

      <Pagination
        basePath="/courses"
        searchParams={sp}
        page={result.page}
        pageCount={result.pageCount}
      />

      <Footer />
    </main>
  );
}
