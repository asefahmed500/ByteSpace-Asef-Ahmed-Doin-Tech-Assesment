"use client";

import { useState } from "react";

/** Share via the Web Share API, falling back to copying the link. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [message, setMessage] = useState("");

  async function handleClick() {
    const url = typeof window === "undefined" ? path : window.location.href;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // user cancelled or share failed: fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch {
      setMessage("Could not copy link");
    }
    window.setTimeout(() => setMessage(""), 2500);
  }

  return (
    <span className="relative">
      <button
        type="button"
        onClick={handleClick}
        className="flex h-10 items-center gap-2 rounded-[24px] bg-electric px-6 backdrop-blur-[20px] transition-transform hover:scale-[1.03]"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
          <circle cx="18" cy="5" r="2.5" stroke="#242528" strokeWidth="1.8" />
          <circle cx="6" cy="12" r="2.5" stroke="#242528" strokeWidth="1.8" />
          <circle cx="18" cy="19" r="2.5" stroke="#242528" strokeWidth="1.8" />
          <path d="M15.6 6.3L8.4 10.7M8.4 13.3l7.2 4.4" stroke="#242528" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span className="text-[16px] leading-6 font-medium text-sg-950">Share</span>
      </button>
      {message ? (
        <span
          role="status"
          className="absolute left-0 top-12 z-10 whitespace-nowrap rounded-lg bg-sg-950 px-3 py-1.5 text-[12px] font-medium text-white"
        >
          {message}
        </span>
      ) : null}
    </span>
  );
}
