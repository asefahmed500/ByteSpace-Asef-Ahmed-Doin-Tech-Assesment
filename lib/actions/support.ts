"use server";

import { getRequestMeta } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { createSupportMessage } from "@/lib/services/support";
import { contactSchema, fieldErrors } from "@/lib/validation/schemas";

export type ContactState =
  | { errors?: Record<string, string>; message?: string; success?: boolean }
  | undefined;

export async function contactAction(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject"),
    message: formData.get("message"),
  });
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const meta = await getRequestMeta();
  if (!rateLimit(`contact:${meta.ip}`, 5)) return { message: rateLimitMessage() };

  try {
    await createSupportMessage(parsed.data);
  } catch {
    return { message: "Could not send your message. Please try again." };
  }
  return { success: true, message: "Message sent. Our team will get back to you by email." };
}
