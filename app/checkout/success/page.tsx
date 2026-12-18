import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckCircleIcon } from "@/components/icons";
import { requireUser } from "@/lib/auth/session";
import { getOrderSummary } from "@/lib/services/enrollments";
import { formatPrice } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Purchase Complete — ByteSpace" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string; course?: string }>;
}) {
  const user = await requireUser("/dashboard");
  const { order } = await searchParams;
  const summary = order ? await getOrderSummary(order, user.id) : null;

  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-16">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1200px] px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            {summary ? "You're enrolled!" : "Order not found"}
          </h1>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-[640px] flex-col items-center gap-6 px-6 py-16 text-center">
        {summary ? (
          <>
            <span className="flex size-20 items-center justify-center rounded-full bg-electric">
              <CheckCircleIcon className="h-10 w-10 text-sg-950" />
            </span>
            <h2 className="font-poppins text-[24px] font-semibold text-sg-950">
              Purchase complete
            </h2>
            <p className="text-[16px] leading-[1.6] text-sg-700">
              {summary.course.title} is now in your library.
              {summary.amountCents > 0
                ? ` ${formatPrice(summary.amountCents, summary.currency)} was recorded on your order.`
                : ""}
            </p>
            <div className="flex w-full items-center gap-4 rounded-2xl border border-sg-200 p-4 text-left">
              <div className="relative h-[64px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-[#443131]">
                <Image src={summary.course.image} alt="" fill sizes="88px" className="object-cover p-1" />
              </div>
              <div className="min-w-0">
                <p className="line-clamp-2 text-[15px] font-medium text-sg-950">
                  {summary.course.title}
                </p>
                <p className="text-[13px] text-sg-400">
                  Order {summary.id.slice(-8).toUpperCase()} · {summary.status}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href={`/learn/${summary.course.slug}`}
                className="flex h-[46px] items-center justify-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
              >
                Start learning
              </Link>
              <Link
                href="/dashboard"
                className="flex h-[46px] items-center justify-center rounded-[24px] border border-sg-200 px-6 text-[16px] font-medium text-sg-700 transition-colors hover:border-sg-300"
              >
                Go to dashboard
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="text-[16px] leading-[1.6] text-sg-700">
              We couldn&rsquo;t find that order on your account. If you completed a
              purchase, it will appear in your dashboard.
            </p>
            <Link
              href="/dashboard"
              className="flex h-[46px] items-center justify-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
            >
              Go to dashboard
            </Link>
          </>
        )}
      </section>

      <Footer />
    </main>
  );
}
