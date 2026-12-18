import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireUser } from "@/lib/auth/session";
import { listNotifications } from "@/lib/services/notifications";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions/notifications";
import { timeAgo } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Notifications — ByteSpace" };

const typeStyles: Record<string, string> = {
  enrollment: "bg-electric/40 text-sg-950",
  "course-completed": "bg-emerald-100 text-emerald-800",
  review: "bg-violet-100 text-violet-800",
  application: "bg-amber-100 text-amber-800",
  system: "bg-sg-100 text-sg-700",
};

export default async function NotificationsPage() {
  const user = await requireUser("/dashboard/notifications");
  const notifications = await listNotifications(user.id, 50);
  const unread = notifications.filter((item) => !item.read).length;

  return (
    <div className="flex flex-col">
      <SectionHeader title="Notifications" subtitle="Updates about your courses, reviews, and account." />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-sg-700" role="status">
          {unread > 0 ? `${unread} unread` : "You're all caught up"}
        </p>
        {unread > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <SubmitButton
              className="flex h-[40px] items-center rounded-[20px] border border-sg-200 px-4 text-[14px] font-medium text-sg-700 transition-colors hover:border-sg-300 disabled:opacity-60"
              pendingLabel="Marking…"
            >
              Mark all as read
            </SubmitButton>
          </form>
        ) : null}
      </div>

      {notifications.length > 0 ? (
        <ul className="mt-6 flex flex-col gap-3">
          {notifications.map((item) => (
            <li
              key={item.id}
              className={`flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-5 ${
                item.read ? "border-sg-200 bg-white" : "border-electric-500/50 bg-electric/5"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${typeStyles[item.type] ?? typeStyles.system}`}
                  >
                    {item.type.replace("-", " ")}
                  </span>
                  <span className="text-[12px] text-sg-400">{timeAgo(item.createdAt)}</span>
                  {!item.read ? (
                    <span className="size-2 rounded-full bg-persian" aria-label="Unread" />
                  ) : null}
                </div>
                <p className="mt-2 text-[16px] font-medium text-sg-950">{item.title}</p>
                {item.body ? (
                  <p className="mt-0.5 text-[14px] leading-[1.6] text-sg-700">{item.body}</p>
                ) : null}
                {item.href ? (
                  <Link
                    href={item.href}
                    className="mt-2 inline-block text-[14px] font-medium text-persian hover:underline"
                  >
                    Open
                  </Link>
                ) : null}
              </div>
              {!item.read ? (
                <form action={markNotificationReadAction.bind(null, item.id)}>
                  <SubmitButton
                    className="rounded-full border border-sg-200 px-3 py-1.5 text-[12px] font-medium text-sg-700 transition-colors hover:border-sg-300 disabled:opacity-60"
                    pendingLabel="…"
                  >
                    Mark read
                  </SubmitButton>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-sg-200 bg-sg-50 p-10 text-center">
          <p className="text-[16px] text-sg-700">
            No notifications yet. Enroll in a course to get started.
          </p>
        </div>
      )}
    </div>
  );
}
