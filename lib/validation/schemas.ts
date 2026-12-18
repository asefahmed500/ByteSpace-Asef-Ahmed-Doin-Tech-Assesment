import { z } from "zod";
import { COURSE_CATEGORIES, COURSE_LEVELS, COURSE_STATUSES } from "@/lib/constants";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Please enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(8, "Be at least 8 characters long.")
  .max(200, "Be at most 200 characters long.")
  .regex(/[a-zA-Z]/, "Contain at least one letter.")
  .regex(/[0-9]/, "Contain at least one number.");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  headline: z.string().trim().max(160).optional().default(""),
  bio: z.string().trim().max(2000).optional().default(""),
  avatar: z.string().trim().max(300).optional().default(""),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const courseSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(160),
  subtitle: z.string().trim().max(200).optional().default(""),
  description: z.string().trim().max(8000).optional().default(""),
  category: z.enum(COURSE_CATEGORIES),
  level: z.enum(COURSE_LEVELS),
  priceCents: z.coerce.number().int().min(0).max(100_000),
  image: z.string().trim().max(300).optional().default(""),
});

export const moduleSchema = z.object({
  title: z.string().trim().min(3, "Module title must be at least 3 characters.").max(200),
  description: z.string().trim().max(2000).optional().default(""),
});

export const lessonSchema = z.object({
  title: z.string().trim().min(3, "Lesson title must be at least 3 characters.").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  content: z.string().trim().max(20000).optional().default(""),
  videoUrl: z
    .string()
    .trim()
    .max(500)
    .refine((value) => value === "" || /^https?:\/\//.test(value), "Video URL must start with http(s)://")
    .optional()
    .default(""),
  durationMinutes: z.coerce.number().int().min(1).max(600),
  isPreview: z.coerce.boolean().optional().default(false),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Choose a rating.").max(5),
  text: z.string().trim().min(3, "Review must be at least 3 characters.").max(4000),
});

export const newsletterSchema = z.object({ email: emailSchema });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  email: emailSchema,
  subject: z.string().trim().min(3, "Subject is required.").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters.").max(5000),
});

export const creatorApplicationSchema = z.object({
  motivation: z.string().trim().min(20, "Tell us a bit more (at least 20 characters).").max(2000),
  portfolioUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value === "" || /^https?:\/\//.test(value),
      "Portfolio URL must start with http(s)://",
    )
    .optional()
    .default(""),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10, "Reset token is missing."),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const courseFilterSchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  level: z.enum(COURSE_LEVELS).optional(),
  sort: z.enum(["newest", "rating", "popular", "price-asc", "price-desc"]).optional(),
  page: z.coerce.number().int().min(1).max(10_000).optional(),
});

export const statusSchema = z.enum(COURSE_STATUSES);

/** Flatten Zod errors into { field: firstMessage } for form UIs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
