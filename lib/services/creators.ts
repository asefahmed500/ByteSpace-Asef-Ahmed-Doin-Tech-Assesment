import { Types } from "mongoose";
import { connectDB } from "@/lib/db/connect";
import { Course, CreatorApplication, Follow, User } from "@/lib/db/models";
import { slugify } from "@/lib/utils/text";
import { listPublishedCoursesByCreator, type CourseCardDTO } from "./courses";
import { notify } from "./notifications";
import { recordAudit } from "./audit";
import type { Actor } from "./actor";

export type CreatorCardDTO = {
  id: string;
  name: string;
  slug: string;
  avatar: string;
  headline: string;
  bio: string;
  courseCount: number;
  followerCount: number;
  studentCount: number;
  ratingAvg: number;
};

async function creatorStats(ids: string[]) {
  const [courseRows, followerRows] = await Promise.all([
    Course.aggregate<{ _id: unknown; count: number; students: number; rating: number }>([
      { $match: { status: "published", creatorId: { $in: ids.map(toObjectId) } } },
      {
        $group: {
          _id: "$creatorId",
          count: { $sum: 1 },
          students: { $sum: "$enrollmentCount" },
          rating: { $avg: "$ratingAvg" },
        },
      },
    ]),
    Follow.aggregate<{ _id: unknown; count: number }>([
      { $match: { creatorId: { $in: ids.map(toObjectId) } } },
      { $group: { _id: "$creatorId", count: { $sum: 1 } } },
    ]),
  ]);
  const courseMap = new Map(courseRows.map((row) => [String(row._id), row]));
  const followerMap = new Map(followerRows.map((row) => [String(row._id), row.count]));
  return { courseMap, followerMap };
}

function toObjectId(id: string) {
  return new Types.ObjectId(id);
}

export async function listCreators(): Promise<CreatorCardDTO[]> {
  await connectDB();
  const creators = await User.find({ role: "creator", status: "active" }).sort({ name: 1 }).lean();
  const { courseMap, followerMap } = await creatorStats(creators.map((c) => String(c._id)));
  return creators.map((creator) => {
    const stats = courseMap.get(String(creator._id));
    return {
      id: String(creator._id),
      name: creator.name,
      slug: creator.slug ?? slugify(creator.name),
      avatar: creator.avatar,
      headline: creator.headline,
      bio: creator.bio,
      courseCount: stats?.count ?? 0,
      followerCount: followerMap.get(String(creator._id)) ?? 0,
      studentCount: stats?.students ?? 0,
      ratingAvg: stats?.rating ? Math.round(stats.rating * 10) / 10 : 0,
    };
  });
}

export async function getCreatorBySlug(
  slug: string,
): Promise<{ creator: CreatorCardDTO; courses: CourseCardDTO[] } | null> {
  await connectDB();
  const creator = await User.findOne({ slug, role: "creator", status: "active" }).lean();
  if (!creator) return null;
  const { courseMap, followerMap } = await creatorStats([String(creator._id)]);
  const stats = courseMap.get(String(creator._id));
  return {
    creator: {
      id: String(creator._id),
      name: creator.name,
      slug: creator.slug ?? slug,
      avatar: creator.avatar,
      headline: creator.headline,
      bio: creator.bio,
      courseCount: stats?.count ?? 0,
      followerCount: followerMap.get(String(creator._id)) ?? 0,
      studentCount: stats?.students ?? 0,
      ratingAvg: stats?.rating ? Math.round(stats.rating * 10) / 10 : 0,
    },
    courses: await listPublishedCoursesByCreator(String(creator._id)),
  };
}

export async function isFollowing(followerId: string, creatorId: string): Promise<boolean> {
  await connectDB();
  return Boolean(await Follow.exists({ followerId, creatorId }));
}

export async function toggleFollow(followerId: string, creatorId: string): Promise<boolean> {
  await connectDB();
  if (followerId === creatorId) throw new Error("You cannot follow yourself.");
  const creator = await User.findOne({ _id: creatorId, role: "creator" }).select("_id").lean();
  if (!creator) throw new Error("Creator not found.");

  const existing = await Follow.findOneAndDelete({ followerId, creatorId }).lean();
  if (existing) return false;
  try {
    await Follow.create({ followerId, creatorId });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
  }
  return true;
}

export async function applyForCreator(
  userId: string,
  input: { motivation: string; portfolioUrl: string },
): Promise<void> {
  await connectDB();
  const user = await User.findById(userId).select("role name").lean();
  if (!user) throw new Error("User not found.");
  if (user.role === "creator" || user.role === "admin") {
    throw new Error("You already have creator access.");
  }
  const pending = await CreatorApplication.findOne({ userId, status: "pending" }).lean();
  if (pending) throw new Error("You already have a pending application.");

  const application = await CreatorApplication.create({ userId, ...input });
  await recordAudit({
    actorId: userId,
    action: "creator.apply",
    entityType: "CreatorApplication",
    entityId: String(application._id),
  });
}

export async function getMyApplication(userId: string) {
  await connectDB();
  const doc = await CreatorApplication.findOne({ userId }).sort({ createdAt: -1 }).lean();
  if (!doc) return null;
  return {
    id: String(doc._id),
    status: doc.status,
    motivation: doc.motivation,
    portfolioUrl: doc.portfolioUrl,
    reviewNote: doc.reviewNote,
    createdAt: doc.createdAt,
  };
}

export async function listApplications() {
  await connectDB();
  const docs = await CreatorApplication.find()
    .sort({ status: 1, createdAt: -1 })
    .populate("userId", "name email avatar role")
    .lean();
  return docs.map((doc) => {
    const user = doc.userId as unknown as {
      _id: unknown;
      name: string;
      email: string;
      avatar: string;
    };
    return {
      id: String(doc._id),
      status: doc.status,
      motivation: doc.motivation,
      portfolioUrl: doc.portfolioUrl,
      reviewNote: doc.reviewNote,
      createdAt: doc.createdAt,
      user: user
        ? { id: String(user._id), name: user.name, email: user.email, avatar: user.avatar }
        : null,
    };
  });
}

export async function uniqueCreatorSlug(name: string): Promise<string> {
  const base = slugify(name) || "creator";
  let slug = base;
  let n = 2;
  while (await User.exists({ slug })) slug = `${base}-${n++}`;
  return slug;
}

export async function reviewApplication(
  admin: Actor,
  applicationId: string,
  decision: "approved" | "rejected",
  note: string,
): Promise<void> {
  if (admin.role !== "admin") throw new Error("Admin access required.");
  await connectDB();
  const application = await CreatorApplication.findById(applicationId);
  if (!application) throw new Error("Application not found.");
  if (application.status !== "pending") throw new Error("This application was already reviewed.");

  application.status = decision;
  application.reviewedBy = admin.id as never;
  application.reviewedAt = new Date();
  application.reviewNote = note;
  await application.save();

  if (decision === "approved") {
    const user = await User.findById(application.userId).select("name role slug").lean();
    if (user && user.role === "student") {
      await User.updateOne(
        { _id: user._id },
        { $set: { role: "creator", slug: user.slug ?? (await uniqueCreatorSlug(user.name)) } },
      );
    }
  }

  await notify({
    userId: String(application.userId),
    type: "application",
    title:
      decision === "approved"
        ? "Your creator application was approved"
        : "Your creator application was reviewed",
    body:
      decision === "approved"
        ? "Welcome aboard! You can now publish courses from your studio."
        : note || "You can update your portfolio and apply again.",
    href: decision === "approved" ? "/studio" : "/become-a-creator",
  });
  await recordAudit({
    actorId: admin.id,
    action: `creator.application.${decision}`,
    entityType: "CreatorApplication",
    entityId: applicationId,
  });
}
