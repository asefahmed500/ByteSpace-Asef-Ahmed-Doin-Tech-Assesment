import { connectDB } from "@/lib/db/connect";
import {
  AuditLog,
  Course,
  CreatorApplication,
  Enrollment,
  Order,
  Review,
  SupportMessage,
  User,
} from "@/lib/db/models";
import { ROLES, type Role } from "@/lib/constants";
import { parsePagination } from "@/lib/utils/pagination";
import { escapeRegex } from "@/lib/utils/text";
import { recordAudit } from "./audit";
import { notify } from "./notifications";
import { uniqueCreatorSlug } from "./creators";
import type { Actor } from "./actor";

export type AdminStats = {
  users: number;
  creators: number;
  courses: number;
  published: number;
  enrollments: number;
  reviews: number;
  revenueCents: number;
  pendingApplications: number;
  openSupport: number;
};

export async function getAdminStats(): Promise<AdminStats> {
  await connectDB();
  const [users, creators, courses, published, enrollments, reviews, revenue, pendingApplications, openSupport] =
    await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: "creator" }),
      Course.countDocuments({}),
      Course.countDocuments({ status: "published" }),
      Enrollment.countDocuments({}),
      Review.countDocuments({}),
      Order.aggregate<{ _id: null; total: number }>([
        { $match: { status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amountCents" } } },
      ]),
      CreatorApplication.countDocuments({ status: "pending" }),
      SupportMessage.countDocuments({ status: "open" }),
    ]);
  return {
    users,
    creators,
    courses,
    published,
    enrollments,
    reviews,
    revenueCents: revenue[0]?.total ?? 0,
    pendingApplications,
    openSupport,
  };
}

export type AdminUserDTO = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended";
  avatar: string;
  createdAt: Date;
};

export async function listUsers(options: { q?: string; page?: number } = {}) {
  await connectDB();
  const { page, pageSize, skip } = parsePagination({ page: String(options.page ?? 1) }, 12);
  const filter: Record<string, unknown> = {};
  if (options.q) {
    const rx = new RegExp(escapeRegex(options.q), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [docs, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
    User.countDocuments(filter),
  ]);
  return {
    items: docs.map<AdminUserDTO>((doc) => ({
      id: String(doc._id),
      name: doc.name,
      email: doc.email,
      role: doc.role,
      status: doc.status,
      avatar: doc.avatar,
      createdAt: doc.createdAt,
    })),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function updateUserRole(actor: Actor, userId: string, role: Role): Promise<void> {
  if (actor.role !== "admin") throw new Error("Admin access required.");
  if (!ROLES.includes(role)) throw new Error("Unknown role.");
  if (actor.id === userId) throw new Error("You cannot change your own role.");
  await connectDB();

  const user = await User.findById(userId);
  if (!user) throw new Error("User not found.");
  if (user.role === "admin" && role !== "admin") {
    const admins = await User.countDocuments({ role: "admin", status: "active" });
    if (admins <= 1) throw new Error("At least one active admin is required.");
  }
  const previous = user.role;
  user.role = role;
  if (role === "creator" && !user.slug) user.slug = await uniqueCreatorSlug(user.name);
  await user.save();

  await notify({
    userId,
    type: "system",
    title: `Your account role changed to ${role}`,
    body: "Contact support if you believe this was a mistake.",
    href: "/dashboard",
  });
  await recordAudit({
    actorId: actor.id,
    action: "admin.user.role",
    entityType: "User",
    entityId: userId,
    meta: { from: previous, to: role },
  });
}

export async function updateUserStatus(
  actor: Actor,
  userId: string,
  status: "active" | "suspended",
): Promise<void> {
  if (actor.role !== "admin") throw new Error("Admin access required.");
  if (actor.id === userId) throw new Error("You cannot change your own account status.");
  await connectDB();
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found.");
  user.status = status;
  await user.save();
  await recordAudit({
    actorId: actor.id,
    action: "admin.user.status",
    entityType: "User",
    entityId: userId,
    meta: { status },
  });
}

export async function listAllCourses(options: { q?: string; page?: number } = {}) {
  await connectDB();
  const { page, pageSize, skip } = parsePagination({ page: String(options.page ?? 1) }, 12);
  const filter: Record<string, unknown> = {};
  if (options.q) filter.title = new RegExp(escapeRegex(options.q), "i");
  const [docs, total] = await Promise.all([
    Course.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("creatorId", "name")
      .lean(),
    Course.countDocuments(filter),
  ]);
  return {
    items: docs.map((doc) => ({
      id: String(doc._id),
      title: doc.title,
      slug: doc.slug,
      status: doc.status,
      category: doc.category,
      priceCents: doc.priceCents,
      enrollmentCount: doc.enrollmentCount,
      ratingAvg: doc.ratingAvg,
      creatorName: (doc.creatorId as unknown as { name?: string })?.name ?? "Unknown",
      createdAt: doc.createdAt,
    })),
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listAuditLogs(page = 1) {
  await connectDB();
  const { page: safePage, pageSize, skip } = parsePagination({ page: String(page) }, 20);
  const [docs, total] = await Promise.all([
    AuditLog.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("actorId", "name email")
      .lean(),
    AuditLog.countDocuments(),
  ]);
  return {
    items: docs.map((doc) => ({
      id: String(doc._id),
      action: doc.action,
      entityType: doc.entityType,
      entityId: doc.entityId,
      meta: doc.meta,
      ip: doc.ip,
      createdAt: doc.createdAt,
      actorName: (doc.actorId as unknown as { name?: string })?.name ?? "System",
    })),
    total,
    page: safePage,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listSupportMessages() {
  await connectDB();
  const docs = await SupportMessage.find().sort({ status: 1, createdAt: -1 }).limit(100).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    status: doc.status,
    createdAt: doc.createdAt,
  }));
}

export async function resolveSupportMessage(actor: Actor, id: string): Promise<void> {
  if (actor.role !== "admin") throw new Error("Admin access required.");
  await connectDB();
  await SupportMessage.updateOne({ _id: id }, { $set: { status: "resolved" } });
  await recordAudit({ actorId: actor.id, action: "admin.support.resolve", entityType: "SupportMessage", entityId: id });
}
