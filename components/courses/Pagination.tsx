import Link from "next/link";
import { buildQuery, pageNumbers } from "@/lib/utils/pagination";

function ChevronIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
      style={{ transform: dir === "left" ? "rotate(180deg)" : undefined }}
    >
      <path
        d="M9 5L16 12L9 19"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Pagination({
  basePath,
  searchParams,
  page,
  pageCount,
}: {
  basePath: string;
  searchParams: Record<string, string | string[] | undefined>;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const numbers = pageNumbers(page, pageCount);

  return (
    <nav
      aria-label="Pagination"
      className="mx-auto flex w-full max-w-[420px] flex-wrap items-center justify-center gap-4 px-6 pb-[120px]"
    >
      {page > 1 ? (
        <Link
          href={buildQuery(basePath, searchParams, { page: page - 1 })}
          rel="prev"
          aria-label="Previous page"
          className="flex h-12 w-14 items-center justify-center rounded-[24px] border border-sg-200 bg-white text-sg-700 transition-colors hover:border-sg-300"
        >
          <ChevronIcon dir="left" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="flex h-12 w-14 items-center justify-center rounded-[24px] border border-sg-100 bg-sg-50 text-sg-300"
        >
          <ChevronIcon dir="left" />
        </span>
      )}

      <span className="flex items-center gap-6">
        {numbers.map((n) =>
          n === page ? (
            <span
              key={n}
              aria-current="page"
              className="font-poppins text-[20px] leading-[1.4] font-semibold tracking-[-0.01em] text-sg-300"
            >
              {n}
            </span>
          ) : (
            <Link
              key={n}
              href={buildQuery(basePath, searchParams, { page: n })}
              className="font-poppins text-[20px] leading-[1.4] font-semibold tracking-[-0.01em] text-sg-950 transition-colors hover:text-persian"
            >
              {n}
            </Link>
          ),
        )}
      </span>

      {page < pageCount ? (
        <Link
          href={buildQuery(basePath, searchParams, { page: page + 1 })}
          rel="next"
          aria-label="Next page"
          className="flex h-12 w-14 items-center justify-center rounded-[24px] border border-sg-200 bg-white text-sg-950 transition-colors hover:border-sg-300"
        >
          <ChevronIcon dir="right" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="flex h-12 w-14 items-center justify-center rounded-[24px] border border-sg-100 bg-sg-50 text-sg-300"
        >
          <ChevronIcon dir="right" />
        </span>
      )}
    </nav>
  );
}
