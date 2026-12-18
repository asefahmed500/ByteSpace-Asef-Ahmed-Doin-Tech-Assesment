import Image from "next/image";
import Link from "next/link";
import AvatarStack from "./AvatarStack";
import SignalIcon from "./SignalIcon";
import { RatingStarIcon } from "./icons";
import { formatDuration, formatPrice } from "@/lib/utils/format";

export type Course = {
  title: string;
  by: string;
  image: string;
  href?: string;
  rating?: number;
  level?: string;
  lessons?: number;
  durationMinutes?: number;
  learners?: number;
  priceCents?: number;
  currency?: string;
  avatarStart?: number;
  starClass?: string;
};

export default function CourseCard({
  course,
  avatarStart = 0,
  starClass = "text-sg-200",
  eager = false,
}: {
  course: Course;
  avatarStart?: number;
  starClass?: string;
  eager?: boolean;
}) {
  const meta = [
    course.lessons != null ? `${course.lessons} Lessons` : null,
    course.durationMinutes != null ? formatDuration(course.durationMinutes) : null,
  ].filter(Boolean) as string[];

  const card = (
    <article className="relative flex h-full w-full max-w-[373px] flex-col rounded-[24px] border border-sg-200 bg-white p-4 transition-shadow hover:shadow-[0_24px_72px_rgba(4,8,25,0.10)]">
      {/* Cover */}
      <div className="relative h-[195px] overflow-hidden rounded-xl bg-[#443131]">
        <Image
          src={course.image}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 373px"
          priority={eager}
          className="object-cover p-4"
        />
        {meta.length > 0 ? (
          <div className="absolute bottom-[20px] left-[13px] flex flex-wrap gap-3">
            {meta.map((label) => (
              <span
                key={label}
                className="rounded-[24px] bg-[#F6F6F6]/60 px-3 py-1.5 text-[12px] leading-[1.2] font-medium text-ink backdrop-blur-[4px]"
              >
                {label}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Body */}
      <div className="mt-[21px] flex flex-1 flex-col">
        <div className="pr-[64px]">
          <h3 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-black">
            {course.title}
          </h3>
          <p className="mt-1 text-[12px] leading-[1.6] text-ink">{course.by}</p>
        </div>

        <div className="mt-4 flex w-full max-w-[237px] items-center justify-between gap-2">
          {course.level ? (
            <span className="flex h-8 items-center gap-1 rounded-[24px] bg-sg-50 px-3">
              <SignalIcon />
              <span className="text-[12px] leading-[1.2] font-medium text-sg-700">
                {course.level}
              </span>
            </span>
          ) : (
            <span />
          )}
          {course.learners != null && course.learners > 0 ? (
            <AvatarStack
              start={avatarStart}
              size={32}
              overlap={8}
              label={`${course.learners}+`}
            />
          ) : null}
        </div>

        <div className="mt-auto flex items-end pt-4">
          <span className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-persian">
            {course.priceCents != null ? formatPrice(course.priceCents, course.currency) : "Free"}
          </span>
          {course.priceCents ? (
            <span className="ml-0 text-[12px] leading-[1.6] text-ink">/lifetime</span>
          ) : null}
        </div>
      </div>

      {/* Rating */}
      {course.rating != null ? (
        <div className="absolute right-4 top-[232px] flex items-center gap-1">
          <span className="text-[18px] leading-[1.6] text-ink">
            {course.rating.toFixed(1)}
          </span>
          <RatingStarIcon className={`h-6 w-6 ${starClass}`} />
        </div>
      ) : null}
    </article>
  );

  if (course.href) {
    return (
      <Link
        href={course.href}
        className="block h-full w-full max-w-[373px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-persian"
      >
        {card}
      </Link>
    );
  }
  return card;
}
