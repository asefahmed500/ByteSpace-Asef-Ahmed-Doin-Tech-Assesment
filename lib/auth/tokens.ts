import { createHash, randomBytes } from "node:crypto";

/** Opaque session/reset token helpers (pure crypto, safe outside Next). */
export function generateToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
