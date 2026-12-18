import Image from "next/image";
import Link from "next/link";

const ICONS: Record<string, string> = {
  Design: "/assets/icon-design.svg",
  Development: "/assets/icon-development.svg",
  "IT & Software": "/assets/icon-it.svg",
  Business: "/assets/icon-business.svg",
  Marketing: "/assets/icon-marketing.svg",
  Photography: "/assets/icon-photography.svg",
};

function FallbackIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="8" height="8" rx="2" stroke="#242528" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="8" rx="2" stroke="#242528" strokeWidth="1.8" />
      <rect x="3" y="13" width="8" height="8" rx="2" stroke="#242528" strokeWidth="1.8" />
      <rect x="13" y="13" width="8" height="8" rx="2" stroke="#242528" strokeWidth="1.8" />
    </svg>
  );
}

export default function CategoriesSection({
  categories,
}: {
  categories: { category: string; count: number }[];
}) {
  return (
    <section className="bg-white" id="categories">
      {/* Heading */}
      <div className="mx-auto flex w-full max-w-[917px] flex-col items-center gap-4 px-6 text-center">
        <h2 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-vulcan">
          Explore Diverse Learning Paths at Bytespace
        </h2>
        <p className="text-[16px] leading-[1.6] text-sg-400 sm:text-[18px]">
          At Bytespace, we believe in empowering individuals through knowledge.
          Our diverse range of courses spans various fields, ensuring there&apos;s
          something for everyone. Unleash your potential and explore our
          carefully curated categories.
        </p>
      </div>

      {/* Category cards */}
      {categories.length > 0 ? (
        <div className="mx-auto mt-[68px] grid w-full max-w-[1202px] grid-cols-2 gap-10 px-6 pb-[120px] sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map(({ category, count }) => (
            <Link
              key={category}
              href={`/courses?category=${encodeURIComponent(category)}`}
              className="flex h-[167px] w-full max-w-[167px] flex-col items-center justify-center gap-3 rounded-[24px] border border-sg-200 bg-white transition-colors hover:border-sg-300"
            >
              <span className="flex size-[60px] shrink-0 items-center justify-center rounded-full bg-electric">
                {ICONS[category] ? (
                  <Image
                    src={ICONS[category]}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 object-contain"
                  />
                ) : (
                  <FallbackIcon />
                )}
              </span>
              <span className="text-center text-[18px] leading-[1.2] font-medium text-sg-950 lg:text-[20px]">
                {category}
              </span>
              <span className="text-[12px] text-sg-400">
                {count} {count === 1 ? "course" : "courses"}
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
