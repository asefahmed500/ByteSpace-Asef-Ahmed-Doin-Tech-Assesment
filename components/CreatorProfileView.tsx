import Image from "next/image";
import Link from "next/link";
import CourseCard from "./CourseCard";
import { SubmitButton } from "./ui/SubmitButton";
import type { CreatorCardDTO } from "@/lib/services/creators";
import type { CourseCardDTO } from "@/lib/services/courses";
import { toCourseCard } from "@/lib/ui/course";
import { toggleFollowAction } from "@/lib/actions/follow";

export type Creator = CreatorCardDTO;

/** The Creator Profile page body. */
export default function CreatorProfileView({
  creator,
  courses,
  isFollowing,
  isAuthed,
  isSelf,
}: {
  creator: Creator;
  courses: CourseCardDTO[];
  isFollowing: boolean;
  isAuthed: boolean;
  isSelf: boolean;
}) {
  const profilePath = `/creators/${creator.slug}`;

  return (
    <main className="relative bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1198px] px-6 pt-[172px]">
          <div className="flex max-w-[902px] flex-col gap-10">
            {/* Identity */}
            <div className="flex flex-wrap items-center gap-6">
              <Image
                src={creator.avatar}
                alt={creator.name}
                width={96}
                height={96}
                className="size-24 rounded-3xl object-cover"
              />
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
                    {creator.name}
                  </h1>
                  <span className="rounded-[24px] bg-electric px-6 py-2 text-[16px] leading-[1.2] font-medium text-sg-950 backdrop-blur-[20px]">
                    Creator
                  </span>
                </div>
                <p className="text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
                  {creator.headline || "ByteSpace creator"}
                </p>
              </div>
            </div>

            {/* Bio */}
            <p className="max-w-[1197px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
              {creator.bio ||
                `Welcome to the creative world of ${creator.name}. Explore their courses below and learn at your own pace.`}
            </p>

            {/* Stats + follow */}
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex h-[46px] items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
                  <span className="text-[18px] leading-[1.2] font-medium text-persian">
                    {creator.courseCount}
                  </span>
                  <span className="text-[18px] leading-[1.2] font-medium text-sg-950">
                    Courses
                  </span>
                </span>
                <span className="flex h-[46px] items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
                  <span className="text-[18px] leading-[1.2] font-medium text-persian">
                    {creator.followerCount}
                  </span>
                  <span className="text-[18px] leading-[1.2] font-medium text-sg-950">
                    Followers
                  </span>
                </span>
                <span className="flex h-[46px] items-center gap-2 rounded-[24px] bg-white px-6 backdrop-blur-[20px]">
                  <span className="text-[18px] leading-[1.2] font-medium text-persian">
                    {creator.studentCount}
                  </span>
                  <span className="text-[18px] leading-[1.2] font-medium text-sg-950">
                    Students
                  </span>
                </span>
              </div>

              {isSelf ? (
                <Link
                  href="/account"
                  className="flex h-[46px] items-center rounded-[24px] border border-white/40 px-6 text-[18px] leading-[1.2] font-medium text-sg-50 transition-colors hover:bg-white/10"
                >
                  Edit profile
                </Link>
              ) : isAuthed ? (
                <form action={toggleFollowAction.bind(null, creator.id, profilePath)}>
                  <SubmitButton
                    className={
                      isFollowing
                        ? "h-[46px] rounded-[24px] border border-white/40 bg-transparent px-6 text-[18px] leading-[1.2] font-medium text-sg-50 transition-colors hover:bg-white/10 disabled:opacity-60"
                        : "h-[46px] rounded-[24px] bg-electric px-6 text-[18px] leading-[1.2] font-medium text-vulcan transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60"
                    }
                    pendingLabel="…"
                  >
                    {isFollowing ? "Following ✓" : "Follow"}
                  </SubmitButton>
                </form>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(profilePath)}`}
                  className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[18px] leading-[1.2] font-medium text-vulcan transition-transform hover:scale-[1.03]"
                >
                  Follow
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-[1201px] px-6 py-16">
          <h2 className="mb-10 font-poppins text-[28px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            Courses by {creator.name}
          </h2>

          {courses.length > 0 ? (
            <div className="grid grid-cols-1 justify-items-center gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course, i) => (
                <CourseCard key={course.id} course={toCourseCard(course, i)} avatarStart={i} />
              ))}
            </div>
          ) : (
            <p className="text-[16px] leading-[1.6] text-sg-700">
              This creator has not published any courses yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
