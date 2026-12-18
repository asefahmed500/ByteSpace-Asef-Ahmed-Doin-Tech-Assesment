"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: "Home", href: "/" },
  { label: "Courses", href: "/courses" },
  { label: "Creators", href: "/creators" },
] as const;

export default function HeaderNav() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
      {links.map((link) => {
        const active =
          link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={
              active
                ? "text-[16px] leading-[19px] font-medium text-sg-50 transition-colors hover:text-electric"
                : "text-[16px] leading-[26px] text-sg-50/90 transition-colors hover:text-electric"
            }
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
