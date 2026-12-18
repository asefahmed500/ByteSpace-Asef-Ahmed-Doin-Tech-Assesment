import { Schema, model, models, type Model, type Types } from "mongoose";
import { ENROLLMENT_STATUSES, ORDER_STATUSES, type EnrollmentStatus, type OrderStatus } from "@/lib/constants";

/* ---------------------------- Enrollment ---------------------------- */

export interface EnrollmentAttrs {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  status: EnrollmentStatus;
  progressPct: number;
  completedLessons: Types.ObjectId[];
  lastLessonId: Types.ObjectId | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const enrollmentSchema = new Schema<EnrollmentAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    status: { type: String, enum: ENROLLMENT_STATUSES, default: "active" },
    progressPct: { type: Number, default: 0, min: 0, max: 100 },
    completedLessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    lastLessonId: { type: Schema.Types.ObjectId, ref: "Lesson", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Enrollment: Model<EnrollmentAttrs> =
  (models.Enrollment as Model<EnrollmentAttrs>) ||
  model<EnrollmentAttrs>("Enrollment", enrollmentSchema);

/* ------------------------------ Review ------------------------------ */

export interface ReviewAttrs {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  rating: number;
  text: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, minlength: 3, maxlength: 4000 },
  },
  { timestamps: true },
);

reviewSchema.index({ userId: 1, courseId: 1 }, { unique: true });
reviewSchema.index({ courseId: 1, createdAt: -1 });

export const Review: Model<ReviewAttrs> =
  (models.Review as Model<ReviewAttrs>) || model<ReviewAttrs>("Review", reviewSchema);

/* ------------------------------- Order ------------------------------ */

export interface OrderAttrs {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  amountCents: number;
  currency: string;
  status: OrderStatus;
  provider: string;
  providerRef: string;
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const orderSchema = new Schema<OrderAttrs>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    amountCents: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "USD" },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    provider: { type: String, default: "demo" },
    providerRef: { type: String, default: "" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true },
);

orderSchema.index({ userId: 1, createdAt: -1 });

export const Order: Model<OrderAttrs> =
  (models.Order as Model<OrderAttrs>) || model<OrderAttrs>("Order", orderSchema);
