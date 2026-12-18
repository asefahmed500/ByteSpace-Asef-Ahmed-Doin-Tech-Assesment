import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { Pagination } from "@/components/courses/Pagination";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { requireRole } from "@/lib/auth/session";
import { listUsers } from "@/lib/services/admin";
import { updateUserRoleAction, updateUserStatusAction } from "@/lib/actions/admin";
import { ROLES } from "@/lib/constants";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Users — ByteSpace Admin" };

const roleStyles: Record<string, string> = {
  admin: "bg-persian text-white",
  creator: "bg-electric text-sg-950",
  student: "bg-sg-100 text-sg-700",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const admin = await requireRole(["admin"], "/admin/users");
  const sp = await searchParams;
  const result = await listUsers({ q: sp.q, page: Number(sp.page ?? 1) });

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Users"
        subtitle="Roles and account status. Every change is authorization-checked and audited."
        actions={
          <Link href="/admin" className="text-[15px] font-medium text-persian hover:underline">
            ← Admin overview
          </Link>
        }
      />
      <form action="/admin/users" className="mb-6 flex max-w-[520px] items-center gap-3">
        <input
          type="search"
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Search by name or email"
          aria-label="Search users"
          className="h-[46px] w-full rounded-full border border-sg-200 bg-white px-5 text-[15px] outline-none focus:border-persian"
        />
        <button type="submit" className="h-[46px] shrink-0 rounded-full bg-electric px-5 text-[15px] font-medium text-sg-950">
          Search
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-sg-200 bg-white">
        <table className="w-full min-w-[820px] text-left text-[14px]">
          <thead className="border-b border-sg-100 text-[12px] uppercase tracking-wide text-sg-400">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sg-100">
            {result.items.map((user) => (
              <tr key={user.id} className="align-middle">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={user.avatar} alt="" width={36} height={36} className="size-9 rounded-full object-cover" />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-sg-950">{user.name}</p>
                      <p className="truncate text-[12px] text-sg-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <form action={updateUserRoleAction.bind(null, user.id)} className="flex items-center gap-2">
                    <select
                      name="role"
                      defaultValue={user.role}
                      aria-label={`Role for ${user.name}`}
                      disabled={user.id === admin.id}
                      className="h-[34px] rounded-full border border-sg-200 bg-white px-3 text-[13px] capitalize disabled:opacity-50"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                    <SubmitButton
                      className="rounded-full border border-sg-200 px-3 py-1.5 text-[12px] font-medium text-sg-700 disabled:opacity-40"
                      pendingLabel="…"
                    >
                      Save
                    </SubmitButton>
                  </form>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${roleStyles[user.role]}`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${user.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-sg-700">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <form action={updateUserStatusAction.bind(null, user.id, user.status === "active" ? "suspended" : "active")}>
                    <SubmitButton
                      className={`rounded-full border px-3 py-1.5 text-[12px] font-medium disabled:opacity-40 ${
                        user.status === "active"
                          ? "border-red-200 text-red-600"
                          : "border-emerald-200 text-emerald-700"
                      }`}
                      pendingLabel="…"
                    >
                      {user.status === "active" ? "Suspend" : "Activate"}
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
            {result.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sg-700">
                  No users match your search.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Pagination basePath="/admin/users" searchParams={sp} page={result.page} pageCount={result.pageCount} />
    </div>
  );
}
