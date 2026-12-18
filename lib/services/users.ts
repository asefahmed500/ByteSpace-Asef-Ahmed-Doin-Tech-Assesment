import { connectDB } from "@/lib/db/connect";
import { PasswordResetToken, Session, User } from "@/lib/db/models";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { generateToken, hashToken } from "@/lib/auth/tokens";
import { RESET_TOKEN_TTL_MINUTES } from "@/lib/constants";
import { recordAudit } from "./audit";

// A well-formed but unusable hash, used to equalize timing on unknown emails.
const DUMMY_HASH = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;

export type UserProfileDTO = {
  id: string;
  name: string;
  email: string;
  role: "student" | "creator" | "admin";
  avatar: string;
  headline: string;
  bio: string;
  slug: string | null;
  status: "active" | "suspended";
  createdAt: Date;
  lastLoginAt: Date | null;
};

type LeanUser = {
  _id: unknown;
  name: string;
  email: string;
  role: "student" | "creator" | "admin";
  avatar: string;
  headline: string;
  bio: string;
  slug?: string | null;
  status: "active" | "suspended";
  createdAt: Date;
  lastLoginAt: Date | null;
};

function mapUser(user: LeanUser): UserProfileDTO {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    headline: user.headline,
    bio: user.bio,
    slug: user.slug ?? null,
    status: user.status,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<UserProfileDTO> {
  await connectDB();
  const existing = await User.findOne({ email: input.email }).lean();
  if (existing) throw new Error("An account with this email already exists.");

  const passwordHash = await hashPassword(input.password);
  let user;
  try {
    user = await User.create({ name: input.name, email: input.email, passwordHash });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      throw new Error("An account with this email already exists.");
    }
    throw error;
  }
  await recordAudit({
    actorId: String(user._id),
    action: "auth.register",
    entityType: "User",
    entityId: String(user._id),
  });
  return mapUser(user.toObject());
}

export async function authenticate(
  email: string,
  password: string,
): Promise<UserProfileDTO> {
  await connectDB();
  const user = await User.findOne({ email }).select("+passwordHash").lean();
  if (!user) {
    await verifyPassword(password, DUMMY_HASH);
    throw new Error("Invalid email or password.");
  }
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) throw new Error("Invalid email or password.");
  if (user.status !== "active") throw new Error("This account has been suspended.");

  await User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } });
  await recordAudit({
    actorId: String(user._id),
    action: "auth.login",
    entityType: "User",
    entityId: String(user._id),
  });
  return mapUser(user);
}

export async function getUserProfile(id: string): Promise<UserProfileDTO | null> {
  await connectDB();
  const user = await User.findById(id).lean();
  return user ? mapUser(user) : null;
}

export async function updateProfile(
  userId: string,
  input: { name: string; headline?: string; bio?: string; avatar?: string },
): Promise<void> {
  await connectDB();
  await User.updateOne(
    { _id: userId },
    {
      $set: {
        name: input.name,
        headline: input.headline ?? "",
        bio: input.bio ?? "",
        ...(input.avatar ? { avatar: input.avatar } : {}),
      },
    },
  );
  await recordAudit({ actorId: userId, action: "user.profile.update", entityType: "User", entityId: userId });
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await connectDB();
  const user = await User.findById(userId).select("+passwordHash").lean();
  if (!user) throw new Error("User not found.");
  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) throw new Error("Your current password is incorrect.");

  await User.updateOne(
    { _id: userId },
    { $set: { passwordHash: await hashPassword(newPassword) } },
  );
  await recordAudit({ actorId: userId, action: "user.password.change", entityType: "User", entityId: userId });
}

export type SessionInfoDTO = {
  id: string;
  userAgent: string;
  ip: string;
  createdAt: Date;
  expiresAt: Date;
  current: boolean;
};

export async function listUserSessions(
  userId: string,
  currentTokenHash?: string,
): Promise<SessionInfoDTO[]> {
  await connectDB();
  const docs = await Session.find({ userId, expiresAt: { $gt: new Date() } })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    userAgent: doc.userAgent,
    ip: doc.ip,
    createdAt: doc.createdAt,
    expiresAt: doc.expiresAt,
    current: Boolean(currentTokenHash && doc.tokenHash === currentTokenHash),
  }));
}

export async function revokeSession(userId: string, sessionId: string): Promise<void> {
  await connectDB();
  await Session.deleteOne({ _id: sessionId, userId });
}

/**
 * Create a single-use reset token. Returns the raw token so callers can
 * deliver it; no email provider is configured in this project, so the
 * forgot-password page surfaces the link in development only.
 */
export async function requestPasswordReset(
  email: string,
): Promise<{ sent: boolean; devToken?: string }> {
  await connectDB();
  const user = await User.findOne({ email }).select("_id").lean();
  if (!user) return { sent: false };

  await PasswordResetToken.deleteMany({ userId: user._id, usedAt: null });
  const token = generateToken();
  await PasswordResetToken.create({
    userId: user._id,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000),
  });
  await recordAudit({
    actorId: String(user._id),
    action: "auth.password.reset_requested",
    entityType: "User",
    entityId: String(user._id),
  });
  return {
    sent: true,
    devToken: process.env.NODE_ENV !== "production" ? token : undefined,
  };
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  await connectDB();
  const record = await PasswordResetToken.findOne({
    tokenHash: hashToken(token),
    usedAt: null,
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!record) throw new Error("This reset link is invalid or has expired.");

  await User.updateOne(
    { _id: record.userId },
    { $set: { passwordHash: await hashPassword(newPassword) } },
  );
  await PasswordResetToken.updateOne({ _id: record._id }, { $set: { usedAt: new Date() } });
  // Log out every existing session after a password reset.
  await Session.deleteMany({ userId: record.userId });
  await recordAudit({
    actorId: String(record.userId),
    action: "auth.password.reset",
    entityType: "User",
    entityId: String(record.userId),
  });
}
