import type { Role } from "@/lib/constants";

/** Minimal actor identity used by services for authorization decisions. */
export type Actor = { id: string; role: Role };

export function toActor(user: { id: string; role: Role }): Actor {
  return { id: user.id, role: user.role };
}
