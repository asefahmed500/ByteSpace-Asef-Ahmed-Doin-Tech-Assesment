/**
 * Lightweight CSRF hardening for JSON APIs.
 * - Mutations must be JSON (no cross-site HTML form posts).
 * - When an Origin header is present it must match the request host.
 * Combined with the SameSite=Lax session cookie this blocks classic CSRF.
 */
export function checkApiMutation(request: Request): string | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return null;

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return "Content-Type must be application/json.";
  }

  const origin = request.headers.get("origin");
  if (origin) {
    const host = request.headers.get("host");
    try {
      if (!host || new URL(origin).host !== host) return "Cross-origin request blocked.";
    } catch {
      return "Invalid Origin header.";
    }
  }
  return null;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}
