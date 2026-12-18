import Image from "next/image";
import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/utils/format";
import type { CourseDetailDTO, ModuleWithLessons } from "@/lib/services/courses";
import type { CourseAccess } from "@/lib/services/enrollments";
import type { SessionUser } from "@/lib/auth/session";

function FolderCodeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 8a2 2 0 012-2h4.2l2 2.5H19a2 2 0 012 2V17a2 2 0 01-2 2H5a2 2 0 01-2-2V8z"
        stroke="#003BE2"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function VideoCamIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="7" width="10.5" height="10" rx="2" stroke="#003BE2" strokeWidth="1.7" />
      <path d="M14.5 11l5-2.8v7.6l-5-2.8" stroke="#003BE2" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CertificateIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" stroke="#003BE2" strokeWidth="1.7" />
      <circle cx="12" cy="10" r="2.2" stroke="#003BE2" strokeWidth="1.7" />
      <path d="M8 16.5c.6-1.8 2.2-2.7 4-2.7s3.4.9 4 2.7" stroke="#003BE2" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ConsultationIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 6.5A2.5 2.5 0 016.5 4h11A2.5 2.5 0 0120 6.5v7a2.5 2.5 0 01-2.5 2.5H9.5L5 19.5v-3.5H6.5A2.5 2.5 0 014 13.5v-7z"
        stroke="#003BE2"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8.5 9.5h7M8.5 12.5h4.5" stroke="#003BE2" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

const includes = [
  { label: "Learning Resources", Icon: FolderCodeIcon },
  { label: "Quality Lesson Videos", Icon: VideoCamIcon },
  { label: "Certificate of Completion", Icon: CertificateIcon },
  { label: "Private Consultation", Icon: ConsultationIcon },
];

/**
 * Enroll card: pricing, lesson preview, the context-aware call to action,
 * what the course includes, and the creator.
 */
export default function CourseSidebar({
  course,
  curriculum,
  access,
  user,
}: {
  course: CourseDetailDTO;
  curriculum: ModuleWithLessons[];
  access: CourseAccess | null;
  user: SessionUser | null;
}) {
  const lessons = curriculum.flatMap((mod) => mod.lessons);
  const enrollment = access?.enrollment ?? null;
  const canLearn = access?.canLearn ?? false;

  return (
    <div className="flex flex-col rounded-[24px] border border-sg-200 bg-white p-6 sm:p-10">
      <div className="flex flex-col gap-6">
        <h2 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
          {course.lessonCount} Lessons ({formatDuration(course.durationMinutes)})
        </h2>

        {lessons.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {lessons.slice(0, 3).map((lesson, index) => (
              <li key={lesson.id} className="flex items-start justify-between gap-4">
                <span className="flex items-start gap-2">
                  <span className="w-6 shrink-0 text-[16px] leading-[1.2] font-medium text-sg-950">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="max-w-[194px] text-[16px] leading-[1.2] font-medium text-sg-950">
                    {lesson.title}
                  </span>
                </span>
                <span className="shrink-0 text-[16px] leading-[1.6] text-persian">
                  {lesson.durationMinutes} mins
                </span>
              </li>
            ))}
            {lessons.length > 3 ? (
              <li className="text-[16px] leading-[1.6] text-sg-700">
                {lessons.length - 3} more {lessons.length - 3 === 1 ? "lesson" : "lessons"}
              </li>
            ) : null}
          </ul>
        ) : (
          <p className="text-[16px] leading-[1.6] text-sg-700">
            The curriculum for this course is being prepared.
          </p>
        )}

        <div className="h-px bg-[#D1D1D1]" />

        <p className="text-[16px] leading-[1.6] text-sg-700">
          Ready to Dive In? Enroll Now and Start Building Your Digital Future!
        </p>
        <div className="flex items-end">
          <span className="font-poppins text-[36px] leading-[1.2] font-semibold tracking-[-0.01em] text-persian">
            {formatPrice(course.priceCents, course.currency)}
          </span>
          {course.priceCents > 0 ? (
            <span className="text-[16px] leading-[1.6] text-sg-700">/lifetime</span>
          ) : null}
        </div>

        {enrollment ? (
          <div className="flex flex-col gap-2" aria-label="Your progress">
            <div className="flex items-center justify-between text-[14px] font-medium text-sg-700">
              <span>Your progress</span>
              <span>{enrollment.progressPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-[24px] bg-sg-100">
              <div
                className="h-2 rounded-[24px] bg-electric"
                style={{ width: `${enrollment.progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        {canLearn ? (
          <Link
            href={`/learn/${course.slug}`}
            className="flex h-[46px] w-full items-center justify-center rounded-[24px] bg-electric text-[18px] leading-[1.2] font-medium text-sg-950 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {enrollment ? "Continue Learning" : "Open Course"}
          </Link>
        ) : (
          <Link
            href={user ? `/checkout/${course.slug}` : `/login?next=${encodeURIComponent(`/checkout/${course.slug}`)}`}
            className="flex h-[46px] w-full items-center justify-center rounded-[24px] bg-electric text-[18px] leading-[1.2] font-medium text-sg-950 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Enroll Now
          </Link>
        )}

        <h2 className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
          This course include
        </h2>
        <ul className="flex flex-col gap-3">
          {includes.map(({ label, Icon }) => (
            <li key={label} className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                <Icon />
              </span>
              <span className="text-[16px] leading-[1.6] text-sg-700">{label}</span>
            </li>
          ))}
        </ul>

        <div className="h-px bg-[#D1D1D1]" />

        <div className="flex items-center gap-3">
          <Image
            src={course.creator.avatar}
            alt={course.creator.name}
            width={52}
            height={52}
            className="size-[52px] rounded-full object-cover"
          />
          <div>
            <p className="text-[18px] leading-[1.2] font-medium text-sg-950">
              {course.creator.name}
            </p>
            <p className="text-[16px] leading-[1.6] text-sg-700">
              {course.creator.headline || "Professional Creator"}
            </p>
          </div>
        </div>

        {course.creator.slug ? (
          <Link
            href={`/creators/${course.creator.slug}`}
            className="flex h-[35px] w-fit items-center justify-center rounded-[24px] border border-sg-200 px-4 text-[16px] leading-[1.2] font-medium text-sg-700 transition-colors hover:border-sg-300"
          >
            See Full Profile
          </Link>
        ) : null}
      </div>
    </div>
  );
}
