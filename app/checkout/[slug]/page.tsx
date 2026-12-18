import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { EnrollForm } from "@/components/checkout/EnrollForm";
import { CheckCircleIcon } from "@/components/icons";
import { getCourseBySlug } from "@/lib/services/courses";
import { getCourseAccess } from "@/lib/services/enrollments";
import { requireUser } from "@/lib/auth/session";
import { formatDuration, formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Checkout — ByteSpace" };

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/checkout/${slug}`);
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const access = await getCourseAccess(user.id, course.id, user.role);
  if (access.enrolled) redirect(`/learn/${slug}`);

  const demo = (process.env.PAYMENTS_MODE ?? "demo") !== "stripe";

  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-16">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1200px] px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Checkout
          </h1>
          <p className="mt-2 max-w-[560px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
            One step away from {course.title}.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1100px] px-6 py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Payment / enrollment */}
          <div className="flex flex-col gap-6 rounded-[24px] border border-sg-200 bg-white p-6 sm:p-8">
            <h2 className="font-poppins text-[22px] font-semibold tracking-[-0.01em] text-sg-950">
              {course.priceCents === 0 ? "Confirm enrollment" : "Payment"}
            </h2>

            <div className="flex flex-col gap-1 rounded-xl bg-sg-50 p-4 text-[14px] leading-[1.6] text-sg-700">
              <p className="font-medium text-sg-950">Signed in as {user.name}</p>
              <p>{user.email}</p>
            </div>

            <EnrollForm
              courseId={course.id}
              slug={course.slug}
              priceCents={course.priceCents}
              currency={course.currency}
              demo={demo}
            />

            <div className="h-px bg-sg-100" />
            <ul className="flex flex-col gap-3">
              {[
                "Lifetime access to every lesson",
                "Progress tracking across devices",
                "Certificate of completion",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-[14px] text-sg-700">
                  <CheckCircleIcon className="h-5 w-5 shrink-0 text-persian" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Order summary */}
          <aside className="flex h-fit flex-col gap-5 rounded-[24px] border border-sg-200 bg-white p-6">
            <h2 className="font-poppins text-[18px] font-semibold text-sg-950">Order summary</h2>
            <div className="flex gap-4">
              <div className="relative h-[72px] w-[96px] shrink-0 overflow-hidden rounded-xl bg-[#443131]">
                <Image src={course.image} alt="" fill sizes="96px" className="object-cover p-1" />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[15px] font-medium text-sg-950">{course.title}</p>
                <p className="text-[13px] text-sg-400">by {course.creator.name}</p>
                <p className="text-[13px] text-sg-400">
                  {course.lessonCount} lessons · {formatDuration(course.durationMinutes)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-sg-100 pt-4 text-[15px]">
              <span className="text-sg-700">Course price</span>
              <span className="font-medium text-sg-950">
                {formatPrice(course.priceCents, course.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[18px] font-semibold text-sg-950">
              <span>Total</span>
              <span>{formatPrice(course.priceCents, course.currency)}</span>
            </div>

            <Link
              href={`/courses/${course.slug}`}
              className="text-center text-[14px] font-medium text-persian hover:underline"
            >
              Back to course
            </Link>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
