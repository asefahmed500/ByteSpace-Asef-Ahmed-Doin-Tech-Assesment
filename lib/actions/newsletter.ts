"use server";

import { getRequestMeta } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { subscribeToNewsletter } from "@/lib/services/newsletter";
import { newsletterSchema } from "@/lib/validation/schemas";

export type NewsletterState = { message?: string; success?: boolean } | undefined;

export async function subscribeNewsletterAction(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { message: "Enter a valid email address." };

  const meta = await getRequestMeta();
  if (!rateLimit(`newsletter:${meta.ip}`, 10)) return { message: rateLimitMessage() };

  try {
    const result = await subscribeToNewsletter(parsed.data.email);
    return {
      success: true,
      message:
        result === "already"
          ? "You are already subscribed to the newsletter."
          : "Thanks for subscribing! Check your inbox for updates.",
    };
  } catch {
    return { message: "Could not subscribe right now. Please try again." };
  }
}
