import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireRole } from "@/lib/auth/session";
import { getAdminStats, listAuditLogs, listSupportMessages } from "@/lib/services/admin";
import { listApplications } from "@/lib/services/creators";
import { listNewsletterSubscribers } from "@/lib/services/newsletter";
import { resolveSupportAction, reviewApplicationAction } from "@/lib/actions/admin";
import { formatDate, formatPrice, timeAgo } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Admin — ByteSpace" };

export default async function AdminPage() {
  const admin = await requireRole(["admin"], "/admin");
  const [stats, applications, support, audit, subscribers] = await Promise.all([
    getAdminStats(),
    listApplications(),
    listSupportMessages(),
    listAuditLogs(1),
    listNewsletterSubscribers(50),
  ]);
  const pendingApplications = applications.filter((application) => application.status === "pending");
  const openSupport = support.filter((message) => message.status === "open");

  const statCards = [
    { label: "Users", value: stats.users, href: "/admin/users" },
    { label: "Creators", value: stats.creators, href: "/admin/users" },
    { label: "Courses", value: `${stats.published}/${stats.courses}`, href: "/admin/courses" },
    { label: "Enrollments", value: stats.enrollments },
    { label: "Reviews", value: stats.reviews },
    { label: "Revenue", value: formatPrice(stats.revenueCents) },
    { label: "Pending applications", value: stats.pendingApplications },
    { label: "Open support", value: stats.openSupport },
  ];

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Admin"
        subtitle={`Platform overview for ${admin.name}. Manage people, courses, applications and support.`}
        actions={
          <>
            <Link href="/admin/users" className="text-[15px] font-medium text-persian hover:underline">
              Users
            </Link>
            <Link href="/admin/courses" className="text-[15px] font-medium text-persian hover:underline">
              Courses
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statCards.map((stat) => {
          const card = (
            <div className="flex h-full flex-col gap-1 rounded-2xl border border-sg-200 bg-white p-5 transition-colors hover:border-sg-300">
              <span className="font-poppins text-[26px] font-semibold text-sg-950">{stat.value}</span>
              <span className="text-[13px] text-sg-700">{stat.label}</span>
            </div>
          );
          return stat.href ? (
            <Link key={stat.label} href={stat.href}>{card}</Link>
          ) : (
            <div key={stat.label}>{card}</div>
          );
        })}
      </div>

      {/* Creator applications */}
      <section className="mt-12 flex flex-col gap-4">
        <h2 className="font-poppins text-[22px] font-semibold text-sg-950">
          Creator applications
        </h2>
        {pendingApplications.length > 0 ? (
          pendingApplications.map((application) => (
            <article key={application.id} className="flex flex-col gap-4 rounded-2xl border border-sg-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {application.user ? (
                      // eslint-disable-next-line @next/next/no-img-element
                    <img src={application.user.avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
                  ) : null}
                  <div>
                    <p className="text-[15px] font-medium text-sg-950">
                      {application.user?.name ?? "Unknown user"}
                    </p>
                    <p className="text-[13px] text-sg-400">{application.user?.email}</p>
                  </div>
                </div>
                <span className="text-[12px] text-sg-400">{timeAgo(application.createdAt)}</span>
              </div>
              <p className="text-[14px] leading-[1.6] text-sg-700">{application.motivation}</p>
              {application.portfolioUrl ? (
                <a href={application.portfolioUrl} target="_blank" rel="noreferrer noopener" className="w-fit text-[13px] font-medium text-persian hover:underline">
                  {application.portfolioUrl}
                </a>
              ) : null}
              <form action={reviewApplicationAction.bind(null, application.id)} className="flex flex-wrap items-center gap-3">
                <input
                  name="note"
                  placeholder="Optional note to the applicant"
                  className="h-[40px] min-w-[240px] flex-1 rounded-full border border-sg-200 px-4 text-[13px] outline-none focus:border-persian"
                />
                <label className="flex items-center gap-1.5 text-[13px] font-medium text-emerald-700">
                  <input type="radio" name="decision" value="approved" required className="accent-emerald-600" />
                  Approve
                </label>
                <label className="flex items-center gap-1.5 text-[13px] font-medium text-red-600">
                  <input type="radio" name="decision" value="rejected" className="accent-red-500" />
                  Reject
                </label>
                <SubmitButton
                  className="flex h-[36px] items-center rounded-[18px] bg-electric px-4 text-[13px] font-medium text-sg-950 disabled:opacity-60"
                  pendingLabel="Saving…"
                >
                  Submit decision
                </SubmitButton>
              </form>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-sg-200 bg-sg-50 p-6 text-[14px] text-sg-700">
            No pending applications.
          </p>
        )}
      </section>

      {/* Support */}
      <section className="mt-12 flex flex-col gap-4">
        <h2 className="font-poppins text-[22px] font-semibold text-sg-950">Support inbox</h2>
        {openSupport.length > 0 ? (
          openSupport.map((message) => (
            <article key={message.id} className="flex flex-col gap-3 rounded-2xl border border-sg-200 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[15px] font-medium text-sg-950">
                  {message.subject} · <span className="font-normal text-sg-700">{message.name}</span>
                </p>
                <span className="text-[12px] text-sg-400">{timeAgo(message.createdAt)}</span>
              </div>
              <p className="text-[14px] leading-[1.6] text-sg-700">{message.message}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <a href={`mailto:${message.email}`} className="text-[13px] font-medium text-persian hover:underline">
                  Reply to {message.email}
                </a>
                <form action={resolveSupportAction.bind(null, message.id)}>
                  <SubmitButton
                    className="flex h-[34px] items-center rounded-[17px] border border-sg-200 px-4 text-[13px] font-medium text-sg-700 disabled:opacity-60"
                    pendingLabel="Resolving…"
                  >
                    Mark resolved
                  </SubmitButton>
                </form>
              </div>
            </article>
          ))
        ) : (
          <p className="rounded-2xl border border-sg-200 bg-sg-50 p-6 text-[14px] text-sg-700">
            The support inbox is empty.
          </p>
        )}
      </section>

      {/* Newsletter */}
      <details className="mt-12 rounded-2xl border border-sg-200 bg-white p-5">
        <summary className="cursor-pointer font-poppins text-[18px] font-semibold text-sg-950">
          Newsletter subscribers ({subscribers.length})
        </summary>
        <ul className="mt-4 flex flex-col divide-y divide-sg-100">
          {subscribers.map((subscriber) => (
            <li key={subscriber.id} className="flex items-center justify-between gap-3 py-2 text-[14px]">
              <span className="text-sg-950">{subscriber.email}</span>
              <span className="text-[12px] text-sg-400">{formatDate(subscriber.createdAt)}</span>
            </li>
          ))}
          {subscribers.length === 0 ? (
            <li className="py-2 text-[14px] text-sg-700">No subscribers yet.</li>
          ) : null}
        </ul>
      </details>

      {/* Audit log */}
      <section className="mt-12 flex flex-col gap-4">
        <h2 className="font-poppins text-[22px] font-semibold text-sg-950">
          Recent activity <span className="text-[13px] font-normal text-sg-400">(audit log)</span>
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-sg-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead className="border-b border-sg-100 text-[12px] uppercase tracking-wide text-sg-400">
              <tr>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Entity</th>
                <th className="px-4 py-3">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sg-100">
              {audit.items.map((entry) => (
                <tr key={entry.id}>
                  <td className="px-4 py-3 font-medium text-sg-950">{entry.action}</td>
                  <td className="px-4 py-3 text-sg-700">{entry.actorName}</td>
                  <td className="px-4 py-3 text-sg-400">{entry.entityType || "—"}</td>
                  <td className="px-4 py-3 text-sg-400">{timeAgo(entry.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
