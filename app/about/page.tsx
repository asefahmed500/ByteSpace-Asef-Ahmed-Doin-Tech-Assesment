import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getPlatformStats } from "@/lib/services/courses";

export const metadata: Metadata = {
  title: "About — ByteSpace",
  description: "What ByteSpace is and how it works.",
};

export default async function AboutPage() {
  const stats = await getPlatformStats();

  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            About ByteSpace
          </h1>
          <p className="max-w-[640px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
            A course platform where learners find their next skill and creators
            build a living library of knowledge.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[860px] px-6 py-16">
        <div className="flex flex-col gap-6 text-[16px] leading-[1.7] text-sg-700">
          <h2 className="font-poppins text-[28px] font-semibold text-sg-950">
            Learning without the noise
          </h2>
          <p>
            ByteSpace connects people who want to learn with the practitioners who
            do the work. Every course is structured into modules and lessons, with
            progress tracking, reviews from real learners, and certificates when
            you finish.
          </p>
          <p>
            Creators get a full studio: build a curriculum, mark preview lessons,
            set a price, and publish when it&rsquo;s ready. Learners keep lifetime
            access to what they enroll in.
          </p>

          <dl className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-4">
            {[
              { label: "Courses", value: stats.courses },
              { label: "Lessons", value: stats.lessons },
              { label: "Learners", value: stats.learners },
              { label: "Creators", value: stats.creators },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-sg-200 p-5">
                <dt className="text-[13px] text-sg-400">{stat.label}</dt>
                <dd className="font-poppins text-[28px] font-semibold text-sg-950">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-wrap gap-4">
            <Link href="/courses" className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950">
              Browse courses
            </Link>
            <Link href="/become-a-creator" className="flex h-[46px] items-center rounded-[24px] border border-sg-200 px-6 text-[16px] font-medium text-sg-700 hover:border-sg-300">
              Become a creator
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
