"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions/auth";

export type HeaderUser = {
  id: string;
  name: string;
  email: string;
  role: "student" | "creator" | "admin";
  avatar: string;
};

export default function HeaderUserMenu({ user }: { user: HeaderUser }) {
  // Tied to the current path so navigation closes the menu without an effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openPath === pathname;
  const close = () => setOpenPath(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-user-menu]")) setOpenPath(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div className="relative" data-user-menu>
      <button
        type="button"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={user.avatar}
          alt=""
          width={36}
          height={36}
          className="size-9 rounded-full border border-white/30 object-cover"
        />
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-12 z-50 w-[248px] overflow-hidden rounded-2xl border border-sg-200 bg-white shadow-[0_24px_72px_rgba(4,8,25,0.18)]"
        >
          <div className="border-b border-sg-100 px-5 py-4">
            <p className="truncate text-[15px] font-medium text-sg-950">{user.name}</p>
            <p className="truncate text-[13px] text-sg-400">{user.email}</p>
            <span className="mt-2 inline-flex rounded-full bg-electric px-2 py-0.5 text-[11px] font-medium capitalize text-sg-950">
              {user.role}
            </span>
          </div>
          <nav className="flex flex-col py-2" aria-label="Account">
            {[
              { href: "/dashboard", label: "Dashboard" },
              ...(user.role === "creator" || user.role === "admin"
                ? [{ href: "/studio", label: "Creator Studio" }]
                : []),
              ...(user.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
              { href: "/account", label: "Account Settings" },
              { href: "/dashboard/notifications", label: "Notifications" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                onClick={close}
                className="px-5 py-2.5 text-[14px] text-sg-700 transition-colors hover:bg-sg-50 hover:text-sg-950"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <form action={logoutAction} className="border-t border-sg-100 p-2">
            <button
              type="submit"
              role="menuitem"
              className="w-full rounded-xl px-3 py-2.5 text-left text-[14px] font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
