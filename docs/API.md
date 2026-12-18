# ByteSpace API

Base URL: `http://localhost:3000/api`

All responses use one envelope:

```json
{ "ok": true, "data": { } }
```

```json
{ "ok": false, "error": { "message": "Validation failed.", "details": { "email": "Please enter a valid email address." } } }
```

Mutations (`POST`, `PATCH`, `DELETE`) require `Content-Type: application/json`. Authenticated endpoints use the `bs_session` httpOnly cookie set by the login/register endpoints.

## Health

`GET /api/health` → `200`

```json
{ "ok": true, "data": { "status": "healthy", "database": "connected", "timestamp": "2026-12-18T01:43:57.962Z" } }
```

Returns `500` when MongoDB is unreachable.

## Courses

`GET /api/courses?q=figma&category=Design&level=Beginner&sort=rating&page=1`

| Param | Values |
| --- | --- |
| `q` | free text (max 120) |
| `category` | exact category name |
| `level` | `Beginner` \| `Intermediate` \| `Advanced` |
| `sort` | `newest` (default) \| `rating` \| `popular` \| `price-asc` \| `price-desc` |
| `page` | integer ≥ 1 |

```json
{
  "ok": true,
  "data": {
    "items": [
      {
        "id": "6b24241d95c9a42c3b36cd63",
        "title": "Learn Figma from Basic",
        "slug": "learn-figma-from-basic",
        "subtitle": "Master Interface Design from the Ground Up",
        "image": "/assets/courses/course-art-1.png",
        "category": "Design",
        "level": "Beginner",
        "priceCents": 0,
        "currency": "USD",
        "ratingAvg": 4.5,
        "ratingCount": 4,
        "enrollmentCount": 1,
        "lessonCount": 8,
        "durationMinutes": 135,
        "creator": { "id": "…", "name": "PurePearl Studio", "slug": "purepearl-studio", "avatar": "/assets/avatars/avatar-4.png", "headline": "Passionate UI/UX, Web designer" }
      }
    ],
    "total": 1,
    "page": 1,
    "pageCount": 1,
    "pageSize": 9
  }
}
```

Invalid params → `422`. `GET /api/courses/[slug]` returns one course or `404`.

## Auth

`POST /api/auth/register`

```json
{ "name": "Jamie Davis", "email": "jamie@example.com", "password": "Secret123", "confirmPassword": "Secret123" }
```

→ `201` with the user; sets the session cookie. Duplicate email → `409`. Invalid body → `422`.

`POST /api/auth/login`

```json
{ "email": "alex@bytespace.dev", "password": "Student123!" }
```

→ `200` `{ "user": { "id", "name", "email", "role" } }`; bad credentials → `401`; too many attempts → `429`.

`POST /api/auth/logout` → deletes the session server-side and clears the cookie.

## Me

`GET /api/me` (session required)

```json
{ "ok": true, "data": { "user": { "id": "…", "name": "Alex Bennett", "email": "…", "role": "student", "avatar": "…", "slug": null, "headline": "Enthusiastic learner" } } }
```

`401` without a valid session.

## Notifications

`GET /api/notifications` (session)

```json
{ "ok": true, "data": { "items": [ { "id": "…", "type": "enrollment", "title": "You're enrolled in …", "body": "…", "href": "/courses/…", "read": false, "createdAt": "…" } ], "unread": 1 } }
```

`PATCH /api/notifications` → marks everything read, returns `{ "unread": 0 }`.

## Newsletter

`POST /api/newsletter`

```json
{ "email": "reader@example.com" }
```

→ `201 { "subscribed": true }` or `200 { "subscribed": true, "alreadySubscribed": true }`.

## Payment webhook

`POST /api/webhooks/payment` requires `STRIPE_WEBHOOK_SECRET`; otherwise `501`.

The handler verifies the `stripe-signature` header (`t` + HMAC-SHA256 `v1`, 5-minute tolerance), then on `checkout.session.completed` fulfils the order idempotently using `metadata.userId` and `metadata.courseId`. Replayed events return `{ "received": true, "enrolled": false }`.
