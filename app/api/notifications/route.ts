import { getSessionUser } from "@/lib/auth/session";
import {
  listNotifications,
  markAllNotificationsRead,
  unreadNotificationCount,
} from "@/lib/services/notifications";
import { checkApiMutation } from "@/lib/api/guards";
import { fail, ok, unauthorized } from "@/lib/api/response";

export const dynamic = "force-dynamic";

/** GET /api/notifications */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const [items, unread] = await Promise.all([
    listNotifications(user.id, 50),
    unreadNotificationCount(user.id),
  ]);
  return ok({ items, unread });
}

/** PATCH /api/notifications — mark everything as read. */
export async function PATCH(request: Request) {
  const guard = checkApiMutation(request);
  if (guard) return fail(guard, 403);
  const user = await getSessionUser();
  if (!user) return unauthorized();
  await markAllNotificationsRead(user.id);
  return ok({ unread: 0 });
}
