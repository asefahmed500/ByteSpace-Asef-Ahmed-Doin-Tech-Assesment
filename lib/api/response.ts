export type ApiError = { message: string; details?: unknown };

export function ok<T>(data: T, init?: ResponseInit): Response {
  return Response.json({ ok: true, data }, init);
}

export function created<T>(data: T): Response {
  return ok(data, { status: 201 });
}

export function fail(message: string, status = 400, details?: unknown): Response {
  return Response.json(
    { ok: false, error: { message, ...(details ? { details } : {}) } satisfies ApiError },
    { status },
  );
}

export function unauthorized(message = "You must be signed in."): Response {
  return fail(message, 401);
}

export function forbidden(message = "You do not have access to this resource."): Response {
  return fail(message, 403);
}

export function notFound(message = "Not found."): Response {
  return fail(message, 404);
}

export function serverError(message = "Something went wrong."): Response {
  return fail(message, 500);
}
