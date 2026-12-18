import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import type { Metadata } from "next";

import SectionHeader from "@/components/layout/SectionHeader";
import { ProfileForm } from "@/components/account/ProfileForm";
import { PasswordForm } from "@/components/account/PasswordForm";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { hashToken } from "@/lib/auth/tokens";
import { SESSION_COOKIE } from "@/lib/constants";
import { getUserProfile, listUserSessions } from "@/lib/services/users";
import { revokeSessionAction } from "@/lib/actions/account";
import { formatDate, timeAgo } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Account Settings — ByteSpace" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const profile = await getUserProfile(user.id);
  if (!profile) notFound();

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const sessions = await listUserSessions(user.id, token ? hashToken(token) : undefined);

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Account settings"
        subtitle="Update how you appear on ByteSpace and keep your account secure."
      />
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <ProfileForm
          user={{
            name: profile.name,
            headline: profile.headline,
            bio: profile.bio,
            avatar: profile.avatar,
          }}
        />

        <div className="flex flex-col gap-8">
          <PasswordForm />

          <section className="flex flex-col gap-4 rounded-[24px] border border-sg-200 bg-white p-6">
            <h2 className="font-poppins text-[20px] font-semibold text-sg-950">
              Active sessions
            </h2>
            <p className="text-[13px] leading-[1.6] text-sg-400">
              Devices signed in to your account. Revoke anything you don&rsquo;t recognize.
            </p>
            <ul className="flex flex-col divide-y divide-sg-100">
              {sessions.map((session) => (
                <li key={session.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-sg-950">
                      {session.userAgent || "Unknown device"}
                      {session.current ? (
                        <span className="ml-2 rounded-full bg-electric px-2 py-0.5 text-[10px] font-medium text-sg-950">
                          This device
                        </span>
                      ) : null}
                    </p>
                    <p className="text-[12px] text-sg-400">
                      {session.ip} · started {timeAgo(session.createdAt)} · expires{" "}
                      {formatDate(session.expiresAt)}
                    </p>
                  </div>
                  {!session.current ? (
                    <form action={revokeSessionAction.bind(null, session.id)}>
                      <SubmitButton
                        className="rounded-full border border-red-200 px-3 py-1.5 text-[12px] font-medium text-red-600 disabled:opacity-60"
                        pendingLabel="…"
                      >
                        Revoke
                      </SubmitButton>
                    </form>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
