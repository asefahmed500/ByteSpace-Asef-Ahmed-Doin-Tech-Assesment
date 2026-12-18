import { getRequestMeta } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { subscribeToNewsletter } from "@/lib/services/newsletter";
import { newsletterSchema } from "@/lib/validation/schemas";
import { checkApiMutation, readJson } from "@/lib/api/guards";
import { created, fail, ok } from "@/lib/api/response";

export async function POST(request: Request) {
  const guard = checkApiMutation(request);
  if (guard) return fail(guard, 403);

  const parsed = newsletterSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail("Enter a valid email address.", 422);

  const meta = await getRequestMeta();
  if (!rateLimit(`api-newsletter:${meta.ip}`, 10)) return fail(rateLimitMessage(), 429);

  const result = await subscribeToNewsletter(parsed.data.email, "api");
  return result === "subscribed"
    ? created({ subscribed: true })
    : ok({ subscribed: true, alreadySubscribed: true });
}
