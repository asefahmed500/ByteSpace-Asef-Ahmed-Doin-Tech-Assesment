import "server-only";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import type { Types } from "mongoose";

import { connectDB } from "@/lib/db/connect";
import { Session, User } from "@/lib/db/models";
import { hashToken } from "@/lib/auth/tokens";
import { SESSION_COOKIE, SESSION_TTL_DAYS, type Role } from "@/lib/constants";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  slug: string | null;
  headline: string;
};

export type RequestMeta = { userAgent: string; ip: string };

export async function getRequestMeta(): Promise<RequestMeta> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  return {
    userAgent: (h.get("user-agent") ?? "").slice(0, 400),
    ip: (forwarded?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim().slice(0, 100),
  };
}

/** Current signed-in user, deduplicated per request with React cache. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  await connectDB();
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;

  const user = await User.findById(session.userId).lean();
  if (!user || user.status !== "active") return null;

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    slug: user.slug ?? null,
    headline: user.headline,
  };
});

/** Require authentication in pages/actions; redirects to login when absent. */
export async function requireUser(nextPath?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return user;
}

/** Require one of the given roles; redirects members without access. */
export async function requireRole(roles: Role[], nextPath?: string): Promise<SessionUser> {
  const user = await requireUser(nextPath);
  if (!roles.includes(user.role)) redirect("/dashboard?denied=1");
  return user;
}

/** Create a database-backed session and set the httpOnly cookie. */
export async function createUserSession(userId: Types.ObjectId | string): Promise<void> {
  await connectDB();
  const meta = await getRequestMeta();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await Session.create({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    userAgent: meta.userAgent,
    ip: meta.ip,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

/** Delete the current session server-side and clear its cookie. */
export async function destroyCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
  cookieStore.delete(SESSION_COOKIE);
}

/** Revoke every session for a user (optionally keeping the current one). */
export async function destroyUserSessions(
  userId: Types.ObjectId | string,
  keepCurrent = false,
): Promise<void> {
  await connectDB();
  const filter: Record<string, unknown> = { userId };
  if (keepCurrent) {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (token) filter.tokenHash = { $ne: hashToken(token) };
  }
  await Session.deleteMany(filter);
}
