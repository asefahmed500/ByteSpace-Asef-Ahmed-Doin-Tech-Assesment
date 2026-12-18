"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Creators", href: "/creators" },
] as const;

export default function HeaderMobileNav({ isAuthed }: { isAuthed: boolean }) {
  // The menu is tied to the path it was opened on, so navigating closes it
  // without a setState-in-effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openPath === pathname;

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpenPath(open ? null : pathname)}
        className="flex size-10 items-center justify-center rounded-full text-sg-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="absolute inset-x-4 top-[96px] z-50 flex flex-col gap-1 rounded-2xl border border-sg-200 bg-white p-3 shadow-[0_24px_72px_rgba(4,8,25,0.18)]"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-4 py-3 text-[16px] font-medium text-sg-950 hover:bg-sg-50"
            >
              {link.label}
            </Link>
          ))}
          {isAuthed ? (
            <>
              <Link href="/dashboard" className="rounded-xl px-4 py-3 text-[16px] font-medium text-sg-950 hover:bg-sg-50">
                Dashboard
              </Link>
              <Link href="/account" className="rounded-xl px-4 py-3 text-[16px] font-medium text-sg-950 hover:bg-sg-50">
                Account settings
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-xl px-4 py-3 text-[16px] font-medium text-sg-950 hover:bg-sg-50">
                Sign in
              </Link>
              <Link href="/register" className="rounded-xl px-4 py-3 text-[16px] font-medium text-sg-950 hover:bg-sg-50">
                Join us
              </Link>
            </>
          )}
        </nav>
      ) : null}
    </div>
  );
}
