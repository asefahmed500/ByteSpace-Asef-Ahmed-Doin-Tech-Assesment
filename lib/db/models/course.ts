import { Schema, model, models, type Model, type Types } from "mongoose";
import { COURSE_LEVELS, COURSE_STATUSES, type CourseLevel, type CourseStatus } from "@/lib/constants";

/* ------------------------------ Course ------------------------------ */

export interface CourseAttrs {
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  image: string;
  category: string;
  level: CourseLevel;
  priceCents: number;
  currency: string;
  status: CourseStatus;
  creatorId: Types.ObjectId;
  lessonCount: number;
  durationMinutes: number;
  ratingAvg: number;
  ratingCount: number;
  enrollmentCount: number;
  featured: boolean;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const courseSchema = new Schema<CourseAttrs>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, default: "", maxlength: 200 },
    description: { type: String, default: "", maxlength: 8000 },
    image: { type: String, default: "/assets/courses/course-art-1.png" },
    category: { type: String, required: true, index: true },
    level: { type: String, enum: COURSE_LEVELS, default: "Beginner", index: true },
    priceCents: { type: Number, default: 0, min: 0, max: 10_000_00 },
    currency: { type: String, default: "USD" },
    status: { type: String, enum: COURSE_STATUSES, default: "draft", index: true },
    creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    lessonCount: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    enrollmentCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

courseSchema.index({ status: 1, category: 1, createdAt: -1 });
courseSchema.index({ status: 1, featured: -1, ratingAvg: -1 });
courseSchema.index({ title: "text", subtitle: "text", description: "text" });

export const Course: Model<CourseAttrs> =
  (models.Course as Model<CourseAttrs>) || model<CourseAttrs>("Course", courseSchema);

/* ------------------------------ Module ------------------------------ */

export interface ModuleAttrs {
  courseId: Types.ObjectId;
  title: string;
  description: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const moduleSchema = new Schema<ModuleAttrs>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    order: { type: Number, required: true, default: 0 },
  },
  { timestamps: true },
);

moduleSchema.index({ courseId: 1, order: 1 });

export const CourseModule: Model<ModuleAttrs> =
  (models.CourseModule as Model<ModuleAttrs>) ||
  model<ModuleAttrs>("CourseModule", moduleSchema);

/* ------------------------------ Lesson ------------------------------ */

export interface LessonAttrs {
  courseId: Types.ObjectId;
  moduleId: Types.ObjectId;
  title: string;
  description: string;
  content: string;
  videoUrl: string;
  durationMinutes: number;
  order: number;
  isPreview: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const lessonSchema = new Schema<LessonAttrs>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 2000 },
    content: { type: String, default: "", maxlength: 20000 },
    videoUrl: { type: String, default: "" },
    durationMinutes: { type: Number, default: 10, min: 1, max: 600 },
    order: { type: Number, required: true, default: 0 },
    isPreview: { type: Boolean, default: false },
  },
  { timestamps: true },
);

lessonSchema.index({ courseId: 1, order: 1 });
lessonSchema.index({ moduleId: 1, order: 1 });

export const Lesson: Model<LessonAttrs> =
  (models.Lesson as Model<LessonAttrs>) || model<LessonAttrs>("Lesson", lessonSchema);
