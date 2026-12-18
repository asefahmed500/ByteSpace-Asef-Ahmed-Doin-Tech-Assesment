"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white px-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-red-50 text-red-500">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M12 8v5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </span>
      <div>
        <h1 className="font-poppins text-[28px] font-semibold text-sg-950">
          Something went wrong
        </h1>
        <p className="mt-2 max-w-[440px] text-[16px] leading-[1.6] text-sg-700">
          We hit an unexpected error. You can try again, or head back home.
        </p>
        {error.digest ? (
          <p className="mt-2 font-mono text-[12px] text-sg-400">Reference: {error.digest}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="flex h-[46px] items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950 transition-transform hover:scale-[1.03]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="flex h-[46px] items-center rounded-[24px] border border-sg-200 px-6 text-[16px] font-medium text-sg-700 transition-colors hover:border-sg-300"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
