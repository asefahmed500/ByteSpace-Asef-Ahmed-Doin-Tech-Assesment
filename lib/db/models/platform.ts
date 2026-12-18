import { Schema, model, models, type Model, type Types } from "mongoose";
import { APPLICATION_STATUSES, NOTIFICATION_TYPES, type ApplicationStatus, type NotificationType } from "@/lib/constants";

/* --------------------------- Notification --------------------------- */

export interface NotificationAttrs {
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  href: string;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<NotificationAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: NOTIFICATION_TYPES, default: "system" },
    title: { type: String, required: true, maxlength: 200 },
    body: { type: String, default: "", maxlength: 1000 },
    href: { type: String, default: "" },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });

export const Notification: Model<NotificationAttrs> =
  (models.Notification as Model<NotificationAttrs>) ||
  model<NotificationAttrs>("Notification", notificationSchema);

/* ------------------------------ Audit log --------------------------- */

export interface AuditLogAttrs {
  actorId: Types.ObjectId | null;
  action: string;
  entityType: string;
  entityId: string;
  meta: Record<string, unknown>;
  ip: string;
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<AuditLogAttrs>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null, index: true },
    action: { type: String, required: true, index: true },
    entityType: { type: String, default: "" },
    entityId: { type: String, default: "" },
    meta: { type: Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
  },
  { timestamps: true },
);

auditLogSchema.index({ createdAt: -1 });

export const AuditLog: Model<AuditLogAttrs> =
  (models.AuditLog as Model<AuditLogAttrs>) || model<AuditLogAttrs>("AuditLog", auditLogSchema);

/* ------------------------ Newsletter subscriber --------------------- */

export interface NewsletterSubscriberAttrs {
  email: string;
  source: string;
  createdAt: Date;
  updatedAt: Date;
}

const newsletterSchema = new Schema<NewsletterSubscriberAttrs>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    source: { type: String, default: "footer" },
  },
  { timestamps: true },
);

export const NewsletterSubscriber: Model<NewsletterSubscriberAttrs> =
  (models.NewsletterSubscriber as Model<NewsletterSubscriberAttrs>) ||
  model<NewsletterSubscriberAttrs>("NewsletterSubscriber", newsletterSchema);

/* ------------------------------- Follow ----------------------------- */

export interface FollowAttrs {
  followerId: Types.ObjectId;
  creatorId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const followSchema = new Schema<FollowAttrs>(
  {
    followerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  },
  { timestamps: true },
);

followSchema.index({ followerId: 1, creatorId: 1 }, { unique: true });

export const Follow: Model<FollowAttrs> =
  (models.Follow as Model<FollowAttrs>) || model<FollowAttrs>("Follow", followSchema);

/* ------------------------- Creator application ---------------------- */

export interface CreatorApplicationAttrs {
  userId: Types.ObjectId;
  motivation: string;
  portfolioUrl: string;
  status: ApplicationStatus;
  reviewedBy: Types.ObjectId | null;
  reviewedAt: Date | null;
  reviewNote: string;
  createdAt: Date;
  updatedAt: Date;
}

const creatorApplicationSchema = new Schema<CreatorApplicationAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    motivation: { type: String, required: true, maxlength: 2000 },
    portfolioUrl: { type: String, default: "", maxlength: 500 },
    status: { type: String, enum: APPLICATION_STATUSES, default: "pending", index: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, default: "", maxlength: 1000 },
  },
  { timestamps: true },
);

creatorApplicationSchema.index({ userId: 1, status: 1 });

export const CreatorApplication: Model<CreatorApplicationAttrs> =
  (models.CreatorApplication as Model<CreatorApplicationAttrs>) ||
  model<CreatorApplicationAttrs>("CreatorApplication", creatorApplicationSchema);

/* ----------------------------- Support ------------------------------ */

export interface SupportMessageAttrs {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "open" | "resolved";
  createdAt: Date;
  updatedAt: Date;
}

const supportMessageSchema = new Schema<SupportMessageAttrs>(
  {
    name: { type: String, required: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true },
    subject: { type: String, required: true, maxlength: 200 },
    message: { type: String, required: true, maxlength: 5000 },
    status: { type: String, enum: ["open", "resolved"], default: "open", index: true },
  },
  { timestamps: true },
);

export const SupportMessage: Model<SupportMessageAttrs> =
  (models.SupportMessage as Model<SupportMessageAttrs>) ||
  model<SupportMessageAttrs>("SupportMessage", supportMessageSchema);
