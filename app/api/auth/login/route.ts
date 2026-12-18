import { createUserSession } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { authenticate } from "@/lib/services/users";
import { loginSchema, fieldErrors } from "@/lib/validation/schemas";
import { checkApiMutation, readJson } from "@/lib/api/guards";
import { fail, ok } from "@/lib/api/response";

export async function POST(request: Request) {
  const guard = checkApiMutation(request);
  if (guard) return fail(guard, 403);

  const parsed = loginSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail("Validation failed.", 422, fieldErrors(parsed.error));

  if (!rateLimit(`api-login:${parsed.data.email}`, 10)) return fail(rateLimitMessage(), 429);
  try {
    const user = await authenticate(parsed.data.email, parsed.data.password);
    await createUserSession(user.id);
    return ok({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Sign in failed.", 401);
  }
}
