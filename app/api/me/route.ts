import { getSessionUser } from "@/lib/auth/session";
import { ok, unauthorized } from "@/lib/api/response";

export const dynamic = "force-dynamic";

/** GET /api/me — the currently signed-in user. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  return ok({ user });
}
