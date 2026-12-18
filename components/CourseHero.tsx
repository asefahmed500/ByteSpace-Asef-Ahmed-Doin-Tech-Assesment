import Image from "next/image";
import Link from "next/link";
import SignalIcon from "@/components/SignalIcon";
import { RatingStarIcon } from "@/components/icons";
import { ShareButton } from "@/components/courses/ShareButton";
import type { CourseDetailDTO } from "@/lib/services/courses";

/**
 * Blue hero shared by the course About / Lessons / Reviews pages.
 * All metadata comes from the database via CourseDetailDTO.
 */
export default function CourseHero({
  course,
  previewLessonId,
}: {
  course: CourseDetailDTO;
  previewLessonId?: string;
}) {
  return (
    <section className="relative -mx-6 bg-persian px-6 pb-14 pt-[120px] min-[1080px]:h-[957px] min-[1080px]:pb-0 min-[1080px]:pt-[172px] min-[1440px]:-mx-[120px] min-[1440px]:px-[120px]">
      <div className="bg-blueprint absolute inset-0" aria-hidden />

      <div className="relative z-[2] flex max-w-[820px] flex-col gap-6 min-[1080px]:-mr-[63px]">
        <div className="flex flex-col gap-2">
          <h1 className="font-poppins text-[clamp(24px,3.4vw,34px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50 min-[1440px]:text-[36px]">
            {course.title}
          </h1>
          {course.subtitle ? (
            <p className="font-poppins text-[clamp(17px,1.8vw,20px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
              {course.subtitle}
            </p>
          ) : null}
        </div>
        <p className="text-[16px] leading-[1.2] font-medium text-[#F1F4FE] sm:text-[18px]">
          by {course.creator.name}
        </p>

        {/* Meta pills */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex h-10 items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
            <SignalIcon className="text-persian" />
            <span className="text-[16px] leading-[1.2] font-medium text-sg-950">
              {course.level}
            </span>
          </span>
          <span className="flex h-10 items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
            <RatingStarIcon className="h-6 w-6 text-persian" />
            <span className="text-[16px] leading-[1.2] font-medium text-sg-950">
              {course.ratingCount > 0
                ? `${course.ratingAvg.toFixed(1)} (${course.ratingCount} reviews)`
                : "No reviews yet"}
            </span>
          </span>
          <span className="flex h-10 items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="9" cy="8" r="3.2" stroke="#003BE2" strokeWidth="1.8" />
              <path
                d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"
                stroke="#003BE2"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="16.5" cy="9" r="2.6" stroke="#003BE2" strokeWidth="1.8" />
              <path
                d="M15.5 14.2c2.6.2 5 2 5 4.8"
                stroke="#003BE2"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-[16px] leading-[1.2] font-medium text-sg-950">
              {course.enrollmentCount} {course.enrollmentCount === 1 ? "Student" : "Students"}
            </span>
          </span>
          <ShareButton title={course.title} path={`/courses/${course.slug}`} />
        </div>
      </div>

      {/* Video preview area */}
      <div className="relative z-[2] mt-8 h-0 w-full max-w-[720px] overflow-hidden rounded-[24px] bg-[#443131] pt-[66.5%] min-[1080px]:mt-[59px]">
        <Image
          src={course.image}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 720px"
          className="object-cover opacity-90"
        />
        {previewLessonId ? (
          <Link
            href={`/learn/${course.slug}/${previewLessonId}`}
            aria-label="Watch the free preview lesson"
            className="absolute left-1/2 top-1/2 flex size-[104px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[24px] border border-ink bg-[#3D3D3D]/25 backdrop-blur-[20px] transition-transform hover:scale-105"
          >
            <span className="flex size-[72px] items-center justify-center rounded-[18px] bg-[#F5F2FF]">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
                <path d="M10 7L21 14L10 21V7Z" fill="#7F30F7" />
              </svg>
            </span>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
