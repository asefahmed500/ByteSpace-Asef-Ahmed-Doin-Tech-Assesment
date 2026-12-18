import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CreatorCard from "@/components/creators/CreatorCard";
import { listCreators } from "@/lib/services/creators";

export const metadata: Metadata = {
  title: "Creators — ByteSpace",
  description: "Discover the creators publishing courses on ByteSpace.",
};

export default async function CreatorsPage() {
  const creators = await listCreators();

  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Learn from Our Creators
          </h1>
          <p className="max-w-[626px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
            Designers, developers and makers sharing what they know. Browse a
            creator to see their courses, students and reviews.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1201px] px-6 py-16">
        {creators.length > 0 ? (
          <div className="grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <CreatorCard key={creator.id} creator={creator} />
            ))}
          </div>
        ) : (
          <p className="py-16 text-center text-[16px] leading-[1.6] text-sg-700">
            No creators have published on ByteSpace yet.
          </p>
        )}
      </section>

      <Footer />
    </main>
  );
}
