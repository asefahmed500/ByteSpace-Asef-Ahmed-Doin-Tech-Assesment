import { connectDB } from "@/lib/db/connect";
import { Notification } from "@/lib/db/models";
import type { NotificationType } from "@/lib/constants";

export type NotificationDTO = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: Date;
};

export async function notify(input: {
  userId: string;
  type: NotificationType;
  title: string;
  body?: string;
  href?: string;
}): Promise<void> {
  await connectDB();
  await Notification.create({
    userId: input.userId,
    type: input.type,
    title: input.title,
    body: input.body ?? "",
    href: input.href ?? "",
  });
}

export async function listNotifications(
  userId: string,
  limit = 30,
): Promise<NotificationDTO[]> {
  await connectDB();
  const docs = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(limit).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    type: doc.type,
    title: doc.title,
    body: doc.body,
    href: doc.href,
    read: Boolean(doc.readAt),
    createdAt: doc.createdAt,
  }));
}

export async function unreadNotificationCount(userId: string): Promise<number> {
  await connectDB();
  return Notification.countDocuments({ userId, readAt: null });
}

export async function markNotificationRead(userId: string, id: string): Promise<void> {
  await connectDB();
  await Notification.updateOne({ _id: id, userId }, { $set: { readAt: new Date() } });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await connectDB();
  await Notification.updateMany(
    { userId, readAt: null },
    { $set: { readAt: new Date() } },
  );
}
