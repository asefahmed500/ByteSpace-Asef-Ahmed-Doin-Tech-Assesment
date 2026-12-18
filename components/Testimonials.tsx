import Image from "next/image";
import Link from "next/link";
import { StarRating } from "./courses/StarRating";
import type { TestimonialDTO } from "@/lib/services/reviews";

export default function Testimonials({ testimonials }: { testimonials: TestimonialDTO[] }) {
  return (
    <section className="relative overflow-hidden bg-[#FAFAFA]">
      {/* Ambient gradient blobs (desktop) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
        <div className="blob-lime absolute left-[842px] -top-[241px] size-[1137px] blur-[20px]" />
        <div className="blob-lime-strong absolute left-[395px] -top-[138px] size-[672px] blur-[20px]" />
        <div className="blob-blue absolute -left-[442px] top-[149px] size-[1137px] blur-[20px]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1204px] px-6 pt-[74px] pb-[117px]">
        {/* Heading */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:gap-[43px]">
          <h2 className="max-w-[577px] font-poppins text-[clamp(30px,4vw,44px)] leading-[1.2] font-semibold tracking-[-0.01em] text-black">
            Discover What Our Community Is Saying
          </h2>
          <p className="max-w-[580px] text-[16px] leading-[1.6] text-ink sm:text-[18px]">
            At ByteSpace, our vibrant community of learners and creators is at
            the heart of what we do. Hear directly from those who have
            experienced the transformative journey of learning and creating on
            our platform.
          </p>
        </div>

        {/* Cards */}
        {testimonials.length > 0 ? (
          <div className="mt-[72px] grid grid-cols-1 gap-[41px] md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t, index) => (
              <figure
                key={`${t.name}-${index}`}
                className="mx-auto flex w-full max-w-[374px] flex-col gap-6 rounded-[24px] bg-white p-6"
              >
                <Image
                  src={t.avatar}
                  alt={`Portrait of ${t.name}`}
                  width={80}
                  height={80}
                  className="size-20 rounded-full object-cover"
                />
                <div>
                  <figcaption className="font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-black">
                    {t.name}
                  </figcaption>
                  <p className="mt-1 text-[16px] leading-[1.6] text-persian sm:text-[18px]">
                    {t.role}
                  </p>
                  <StarRating rating={t.rating} size="sm" className="mt-2" />
                </div>
                <blockquote className="text-[16px] leading-[1.6] text-ink sm:text-[18px]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
              </figure>
            ))}
          </div>
        ) : (
          <p className="mt-12 text-[16px] leading-[1.6] text-sg-700">
            Reviews from our community will appear here as learners complete
            courses.{" "}
            <Link href="/courses" className="font-medium text-persian hover:underline">
              Explore the courses
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
