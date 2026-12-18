export const ROLES = ["student", "creator", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export type CourseLevel = (typeof COURSE_LEVELS)[number];

export const COURSE_STATUSES = ["draft", "published", "archived"] as const;
export type CourseStatus = (typeof COURSE_STATUSES)[number];

export const COURSE_CATEGORIES = [
  "Design",
  "Development",
  "IT & Software",
  "Business",
  "Marketing",
  "Photography",
  "UI/UX Design",
  "Data Science",
  "Productivity",
  "Web Development",
] as const;
export type CourseCategory = (typeof COURSE_CATEGORIES)[number];

export const ENROLLMENT_STATUSES = ["active", "completed", "refunded"] as const;
export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export const ORDER_STATUSES = ["pending", "paid", "failed", "refunded"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const APPLICATION_STATUSES = ["pending", "approved", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const NOTIFICATION_TYPES = [
  "enrollment",
  "course-completed",
  "review",
  "application",
  "system",
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const AVATAR_CHOICES = [
  "/assets/avatars/avatar-1.png",
  "/assets/avatars/avatar-2.png",
  "/assets/avatars/avatar-3.png",
  "/assets/avatars/avatar-4.png",
  "/assets/avatars/avatar-5.png",
  "/assets/avatars/avatar-6.png",
  "/assets/avatars/avatar-7.png",
] as const;

export const COURSE_IMAGES = [
  "/assets/courses/course-art-1.png",
  "/assets/courses/course-art-2.png",
  "/assets/courses/course-art-3.png",
  "/assets/courses/course-art-4.png",
  "/assets/courses/course-art-5.png",
  "/assets/courses/course-art-6.png",
] as const;

export const SESSION_COOKIE = "bs_session";
export const SESSION_TTL_DAYS = 30;
export const RESET_TOKEN_TTL_MINUTES = 30;
export const PAGE_SIZE = 9;
