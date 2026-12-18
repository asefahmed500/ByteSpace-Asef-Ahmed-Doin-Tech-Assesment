import Image from "next/image";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth/session";
import { unreadNotificationCount } from "@/lib/services/notifications";
import HeaderNav from "./HeaderNav";
import HeaderMobileNav from "./HeaderMobileNav";
import HeaderUserMenu from "./HeaderUserMenu";

function BellIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9a6 6 0 1112 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M10 19a2 2 0 004 0" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default async function Header({ logoOnly = false }: { logoOnly?: boolean }) {
  const user = logoOnly ? null : await getSessionUser();
  const unread = user ? await unreadNotificationCount(user.id) : 0;

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <div className="mx-auto flex h-[120px] w-full max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-16 xl:px-[120px]">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-start gap-2">
          <Image
            src="/assets/logo-mark.svg"
            alt=""
            width={29}
            height={32}
            className="mt-[3px]"
          />
          <span className="font-clash text-[24px] leading-[30px] font-bold tracking-[0.01em] text-sg-50">
            ByteSpace
          </span>
        </Link>

        {logoOnly ? null : (
          <>
            <HeaderNav />

            {/* Right menu */}
            <div className="flex shrink-0 items-center gap-4 sm:gap-6">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="hidden text-[16px] leading-6 text-sg-50 transition-colors hover:text-electric sm:block"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/notifications"
                    aria-label={
                      unread > 0 ? `Notifications (${unread} unread)` : "Notifications"
                    }
                    className="relative text-sg-50 transition-colors hover:text-electric"
                  >
                    <BellIcon />
                    {unread > 0 ? (
                      <span className="absolute -right-1.5 -top-1.5 flex min-w-[18px] items-center justify-center rounded-full bg-electric px-1 text-[11px] font-bold leading-[18px] text-sg-950">
                        {unread > 9 ? "9+" : unread}
                      </span>
                    ) : null}
                  </Link>
                  <HeaderUserMenu
                    user={{
                      id: user.id,
                      name: user.name,
                      email: user.email,
                      role: user.role,
                      avatar: user.avatar,
                    }}
                  />
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="hidden text-[16px] leading-6 text-sg-50 transition-colors hover:text-electric sm:block"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="text-[16px] leading-6 text-sg-50 transition-colors hover:text-electric"
                  >
                    Join Us
                  </Link>
                </>
              )}
              <HeaderMobileNav isAuthed={Boolean(user)} />
            </div>
          </>
        )}
      </div>
    </header>
  );
}
