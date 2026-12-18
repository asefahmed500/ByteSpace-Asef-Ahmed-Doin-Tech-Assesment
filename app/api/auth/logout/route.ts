import { destroyCurrentSession } from "@/lib/auth/session";
import { checkApiMutation } from "@/lib/api/guards";
import { fail, ok } from "@/lib/api/response";

export async function POST(request: Request) {
  const guard = checkApiMutation(request);
  if (guard) return fail(guard, 403);
  await destroyCurrentSession();
  return ok({ signedOut: true });
}
