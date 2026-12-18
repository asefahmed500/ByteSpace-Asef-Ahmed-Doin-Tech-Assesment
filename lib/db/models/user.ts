import { Schema, model, models, type Model, type Types } from "mongoose";
import { ROLES, type Role } from "@/lib/constants";

/* ------------------------------- User ------------------------------- */

export interface UserAttrs {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  avatar: string;
  headline: string;
  bio: string;
  slug?: string | null;
  status: "active" | "suspended";
  emailVerifiedAt: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserAttrs>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "student", index: true },
    avatar: { type: String, default: "/assets/avatars/avatar-1.png" },
    headline: { type: String, default: "", maxlength: 160 },
    bio: { type: String, default: "", maxlength: 2000 },
    slug: { type: String, unique: true, sparse: true },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    emailVerifiedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.index({ role: 1, createdAt: -1 });

export const User: Model<UserAttrs> =
  (models.User as Model<UserAttrs>) || model<UserAttrs>("User", userSchema);

/* ------------------------------ Session ----------------------------- */

export interface SessionAttrs {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  userAgent: string;
  ip: string;
  createdAt: Date;
  updatedAt: Date;
}

const sessionSchema = new Schema<SessionAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, default: "" },
    ip: { type: String, default: "" },
  },
  { timestamps: true },
);

// Mongo TTL index: expired sessions are removed automatically.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Session: Model<SessionAttrs> =
  (models.Session as Model<SessionAttrs>) || model<SessionAttrs>("Session", sessionSchema);

/* ------------------------- Password reset --------------------------- */

export interface PasswordResetTokenAttrs {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const passwordResetTokenSchema = new Schema<PasswordResetTokenAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true },
    usedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const PasswordResetToken: Model<PasswordResetTokenAttrs> =
  (models.PasswordResetToken as Model<PasswordResetTokenAttrs>) ||
  model<PasswordResetTokenAttrs>("PasswordResetToken", passwordResetTokenSchema);
