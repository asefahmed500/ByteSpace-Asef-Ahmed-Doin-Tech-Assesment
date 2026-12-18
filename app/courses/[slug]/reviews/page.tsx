import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import CoursePageShell from "@/components/CoursePageShell";
import { StarRating } from "@/components/courses/StarRating";
import { ReviewForm } from "@/components/courses/ReviewForm";
import { Pagination } from "@/components/courses/Pagination";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { getCourseBySlug } from "@/lib/services/courses";
import { loadCoursePage } from "@/lib/services/course-page";
import { getReviewSummary, getUserReview, listCourseReviews } from "@/lib/services/reviews";
import { getSessionUser } from "@/lib/auth/session";
import { deleteReviewAction } from "@/lib/actions/reviews";
import { timeAgo } from "@/lib/utils/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return {
    title: course ? `${course.title} Reviews — ByteSpace` : "Course Reviews — ByteSpace",
  };
}

const heading =
  "font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950";

export default async function CourseReviewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ stars?: string; page?: string }>;
}) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const user = await getSessionUser();
  const data = await loadCoursePage(slug, user);
  if (!data) notFound();

  const starsParam = Number.parseInt(sp.stars ?? "", 10);
  const stars = starsParam >= 1 && starsParam <= 5 ? starsParam : undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);

  const [summary, reviewList, myReview] = await Promise.all([
    getReviewSummary(data.course.id),
    listCourseReviews(data.course.id, { stars, page }),
    user ? getUserReview(user.id, data.course.id) : Promise.resolve(null),
  ]);

  return (
    <main className="relative bg-white">
      <CoursePageShell data={data} user={user} tab="reviews">
        <h2 className={heading}>What Learners Are Saying</h2>
        <p className="text-[16px] leading-[1.6] text-sg-700">
          Discover what our learners have to say about their experience with
          &ldquo;{data.course.title}.&rdquo; Read reviews and ratings from individuals
          who have embarked on this learning journey.
        </p>

        {/* Ratings summary card */}
        <div className="flex flex-col items-center gap-6 rounded-2xl border border-sg-200 bg-white p-10 sm:flex-row">
          <div className="flex w-[129px] shrink-0 flex-col items-center rounded-lg bg-electric px-2 py-10 backdrop-blur-[20px]">
            <span className="text-[14px] leading-[1.2] font-medium text-sg-950">
              Ratings
            </span>
            <span className="font-poppins text-[36px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
              {summary.avg.toFixed(1)}
            </span>
            <span className="text-[12px] text-sg-950/70">{summary.total} reviews</span>
          </div>
          <div className="flex w-full min-w-0 flex-1 flex-col gap-1">
            {summary.distribution.map((row) => (
              <div key={row.stars} className="flex items-center gap-4">
                <span className="w-10 shrink-0 text-right text-[13px] font-medium text-sg-700">
                  {row.stars} star
                </span>
                <div className="h-2 max-w-[282px] flex-1 rounded-[24px] bg-sg-100">
                  <div
                    className="h-2 rounded-[24px] bg-electric"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-10 shrink-0 text-right text-[16px] leading-[1.6] text-sg-700">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <h2 className={heading}>Individual Reviews:</h2>

        {/* Rating filters */}
        <div className="flex flex-wrap gap-4">
          <Link
            href={`/courses/${slug}/reviews`}
            className={
              !stars
                ? "flex items-center rounded-[24px] bg-electric px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-950"
                : "flex items-center rounded-[24px] bg-sg-50 px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-700 transition-colors hover:bg-sg-100"
            }
          >
            All rating
          </Link>
          {[5, 4, 3, 2, 1].map((n) => (
            <Link
              key={n}
              href={`/courses/${slug}/reviews?stars=${n}`}
              className={
                stars === n
                  ? "flex items-center gap-1 rounded-[24px] bg-electric px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-950"
                  : "flex items-center gap-1 rounded-[24px] bg-sg-50 px-4 py-3 text-[16px] leading-[1.2] font-medium text-sg-700 transition-colors hover:bg-sg-100"
              }
              aria-current={stars === n ? "true" : undefined}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 17l-5.6 3 1.3-6.2L3 9.5l6.3-.7L12 3z"
                  fill="currentColor"
                />
              </svg>
              {n}
            </Link>
          ))}
        </div>

        {/* Review cards */}
        {reviewList.items.length > 0 ? (
          reviewList.items.map((review) => (
            <article
              key={review.id}
              className="flex flex-col gap-6 rounded-[24px] border border-sg-200 bg-white p-6 sm:p-10"
            >
              <div className="flex flex-wrap items-start justify-between gap-6">
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <Image
                      src={review.user.avatar}
                      alt=""
                      width={52}
                      height={52}
                      className="size-[52px] rounded-full object-cover"
                    />
                    <div>
                      <p className="text-[18px] leading-[1.2] font-medium text-sg-950">
                        {review.user.name}
                      </p>
                      <p className="text-[16px] leading-[1.6] text-sg-700">
                        {review.user.headline || "ByteSpace learner"}
                      </p>
                    </div>
                  </div>
                  <StarRating rating={review.rating} />
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[16px] leading-[1.6] text-sg-700">
                    {timeAgo(review.createdAt)}
                  </span>
                  {user && review.user.id === user.id ? (
                    <form action={deleteReviewAction.bind(null, review.id, slug)}>
                      <SubmitButton
                        className="text-[14px] font-medium text-red-600 hover:underline disabled:opacity-60"
                        pendingLabel="Deleting…"
                      >
                        Delete
                      </SubmitButton>
                    </form>
                  ) : null}
                </div>
              </div>
              <p className="max-w-[643px] text-[16px] leading-[1.6] text-sg-700">
                {review.text}
              </p>
            </article>
          ))
        ) : (
          <div className="rounded-[24px] border border-sg-200 bg-sg-50 p-10 text-center">
            <p className="text-[16px] leading-[1.6] text-sg-700">
              {stars
                ? `No ${stars}-star reviews yet.`
                : "No reviews yet. Be the first to share your experience."}
            </p>
          </div>
        )}

        <Pagination
          basePath={`/courses/${slug}/reviews`}
          searchParams={sp}
          page={reviewList.page}
          pageCount={reviewList.pageCount}
        />

        {/* Review composer */}
        {user && data.access?.enrolled ? (
          <ReviewForm
            courseId={data.course.id}
            slug={slug}
            existing={myReview ? { rating: myReview.rating, text: myReview.text } : null}
          />
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-[24px] border border-sg-200 bg-sg-50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[16px] leading-[1.6] text-sg-700">
              {user
                ? "Enroll in this course to leave a review."
                : "Sign in and enroll to leave a review."}
            </p>
            <Link
              href={
                user
                  ? `/checkout/${slug}`
                  : `/login?next=${encodeURIComponent(`/courses/${slug}/reviews`)}`
              }
              className="flex h-[46px] shrink-0 items-center justify-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
            >
              {user ? "Enroll Now" : "Sign In"}
            </Link>
          </div>
        )}
      </CoursePageShell>

      <Footer />
    </main>
  );
}
