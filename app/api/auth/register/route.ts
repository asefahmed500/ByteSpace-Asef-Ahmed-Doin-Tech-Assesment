import { createUserSession, getRequestMeta } from "@/lib/auth/session";
import { rateLimit, rateLimitMessage } from "@/lib/auth/rate-limit";
import { registerUser } from "@/lib/services/users";
import { registerSchema, fieldErrors } from "@/lib/validation/schemas";
import { checkApiMutation, readJson } from "@/lib/api/guards";
import { created, fail } from "@/lib/api/response";

export async function POST(request: Request) {
  const guard = checkApiMutation(request);
  if (guard) return fail(guard, 403);

  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) return fail("Validation failed.", 422, fieldErrors(parsed.error));

  const meta = await getRequestMeta();
  if (!rateLimit(`api-register:${meta.ip}`, 5)) return fail(rateLimitMessage(), 429);

  try {
    const user = await registerUser({
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    });
    await createUserSession(user.id);
    return created({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create the account.";
    return fail(message, message.includes("already exists") ? 409 : 400);
  }
}
