# ByteSpace

An online course platform: browse courses, enroll, learn lesson by lesson, track progress, earn certificates, and review courses. Creators build and publish courses from a studio; admins manage users, courses, applications, support, and the audit log.

This started as a UI-only Figma implementation and is now a full-stack application backed by **MongoDB + Mongoose**.

## Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, custom ByteSpace design tokens |
| UI kit | shadcn/ui (Base UI primitives, lucide icons) for the authenticated-area sidebar |
| Database | MongoDB + Mongoose 9 |
| Auth | Custom session auth: scrypt password hashing, DB-backed sessions, httpOnly cookie |
| Validation | Zod 4 |
| Tests | Vitest (unit + integration against a local test database) |

## Features

**Public**
- Home page with live platform stats, featured courses, real categories, and testimonials derived from actual reviews.
- Course catalog with search, category/level filters, sorting, and pagination.
- Course pages (About / Lessons / Reviews) with real curriculum, ratings and review filters.
- Creator directory and creator profiles with follow.
- Working newsletter subscription, contact form, help/about/legal pages, branded 404.

**Learner**
- Register, sign in, sign out, forgot/reset password.
- Checkout (free enrollment or paid order), order confirmation, dashboard.
- Lesson player with curriculum navigation, mark-complete, and persisted progress.
- Certificates for completed courses (printable).
- One review per enrolled course (create/update/delete), notifications, profile/password/session settings.

**Creator**
- Creator Studio with per-course student and revenue stats.
- Course editor: details, pricing, cover image, publish/unpublish/archive.
- Curriculum manager: modules and lessons with durations, content, video URL, and free previews.
- Creator applications reviewed by admins.

**Admin**
- Platform stats, creator application approvals, support inbox, newsletter list, audit log.
- User management (roles, suspension) and course management.

**Platform**
- Role-based app sidebar (shadcn/ui) shared by the dashboard, account, studio and admin areas, with mobile sheet navigation and a user menu.
- Role-based authorization enforced in services, server actions, route handlers, and UI.
- Audit log for sensitive operations, in-app notifications, rate limiting, security headers.
- REST API with a consistent response envelope.

## Getting started

Prerequisites: Node.js 20.9+ (developed on Node 24), npm, and a MongoDB server (local `mongod` or Atlas). MongoDB Compass can be used to inspect the local database.

```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run seed                  # creates demo data (DESTRUCTIVE: drops the database)
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | Mongo connection string, e.g. `mongodb://127.0.0.1:27017/bytespace` |
| `NEXT_PUBLIC_APP_URL` | no | Public origin used in metadata, sitemap, robots |
| `PAYMENTS_MODE` | no | `demo` (default) records orders locally; `stripe` disables the local checkout until a Stripe provider is wired |
| `STRIPE_SECRET_KEY` | no | For a real Stripe checkout integration |
| `STRIPE_WEBHOOK_SECRET` | no | Enables signature verification at `POST /api/webhooks/payment` |

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bytespace.dev` | `Admin123!` |
| Creator | `purepearl@bytespace.dev` | `Creator123!` |
| Student | `alex@bytespace.dev` | `Student123!` |
| Student | `jordan@bytespace.dev` | `Student123!` |
| Student | `sam@bytespace.dev` | `Student123!` |
| Student | `riley@bytespace.dev` | `Student123!` |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start the production build |
| `npm run seed` | Reset and seed the database (refuses in production without `ALLOW_PROD_SEED=1`) |
| `npm test` | Run unit + integration tests |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |

## Architecture

```
app/                     Routes (pages, layouts, API route handlers)
  actions/               (none) server actions live in lib/actions
  api/                   REST API: health, courses, auth, me, notifications, newsletter, webhooks
  courses/[slug]/        Course About / Lessons / Reviews
  dashboard/             Learner dashboard, notifications, certificates
  studio/                Creator studio
  admin/                 Admin area
  learn/[slug]/[lessonId] Lesson player
  checkout/[slug]        Checkout + confirmation
components/              UI components (auth, courses, dashboard, studio, account, …)
lib/
  actions/               Server Actions ("use server") used by forms
  api/                   API helpers (response envelope, CSRF guard)
  auth/                  Password hashing, token hashing, session DAL, rate limiting
  db/                    Mongoose connection singleton + models
  services/              Business logic shared by pages, actions and APIs
  ui/                    Design tokens/class helpers
  utils/                 Formatting, pagination, slugs, redirect safety
  validation/            Zod schemas
proxy.ts                 Optimistic route protection (Next 16 proxy = middleware)
scripts/seed.ts          Demo data
tests/                   Vitest unit + integration suites
```

Layers: **routes** render and delegate, **actions/API** validate input and authenticate, **services** own business rules and database access. Authorization is re-checked in services, so hiding UI alone never grants access.

## Data model

`User`, `Session`, `PasswordResetToken`, `Course`, `CourseModule`, `Lesson`, `Enrollment`, `Review`, `Order`, `Notification`, `AuditLog`, `NewsletterSubscriber`, `Follow`, `CreatorApplication`, `SupportMessage`.

Key invariants:
- One enrollment and one review per user per course (unique compound indexes).
- Enrollment progress is derived from completed lessons / total lessons and kept consistent when lessons are deleted.
- Course rating aggregates are recalculated whenever a review changes.
- Orders are fulfilled idempotently (a replayed payment event never double-enrolls).

## Testing

```bash
npm test
```

- Unit: password hashing, formatting, pagination, slugs, redirect safety.
- Integration: catalog queries, enrollment/progress, checkout + idempotent fulfilment, review aggregates, auth/password reset, admin guards. Tests use `mongodb://127.0.0.1:27017/bytespace_test` (override with `TEST_MONGODB_URI`).

## API

Base URL: `/api`. JSON envelope: `{ "ok": true, "data": … }` or `{ "ok": false, "error": { "message", "details?" } }`.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/health` | public | Liveness + DB ping |
| GET | `/courses?q=&category=&level=&sort=&page=` | public | Published courses |
| GET | `/courses/[slug]` | public | Course detail |
| POST | `/auth/register` | public | Create account + session |
| POST | `/auth/login` | public | Sign in |
| POST | `/auth/logout` | session | Sign out |
| GET | `/me` | session | Current user |
| GET | `/notifications` | session | Notifications + unread count |
| PATCH | `/notifications` | session | Mark all read |
| POST | `/newsletter` | public | Subscribe an email |
| POST | `/webhooks/payment` | signature | Payment provider webhook |

Mutations require `Content-Type: application/json`; the session cookie is `httpOnly`, `SameSite=Lax`, and `Secure` in production. See [docs/API.md](docs/API.md) for examples.

## Security

- Passwords: salted scrypt hashes, constant-time verification.
- Sessions: 256-bit random tokens; only SHA-256 hashes stored; TTL cleanup; revocable per device.
- Authorization: server-side role and ownership checks in services/actions; optimistic proxy redirects are not the only guard.
- CSRF: SameSite cookie + JSON-only mutation guard + Origin check for APIs; Server Actions use Next.js origin checks.
- Input validation with Zod on every mutation; Mongo queries use typed filters and escaped regexes for search.
- Rate limiting on login, registration, password reset, newsletter, and contact.
- Security headers in `next.config.ts`; no secrets committed (`.env*` is gitignored; `.env.example` holds placeholders).
- Audit logging for auth, orders, reviews, courses, role changes, applications, and seeds.

## Deployment

1. Provision MongoDB (Atlas or self-hosted) and set `MONGODB_URI`.
2. Set `NEXT_PUBLIC_APP_URL` and any payment variables.
3. `npm ci && npm run build`, then `npm start` (or deploy to a Node host).
4. Run `npm run seed` only for a demo environment; back up before any destructive command.
5. Health check: `GET /api/health`.

Backups: use `mongodump --uri "$MONGODB_URI"` (or Atlas snapshots) and restore with `mongorestore`. Sessions and reset tokens expire automatically via TTL indexes.

## Known limitations

- **Payments are in demo mode by default.** Orders are recorded without charging a card. The Stripe webhook verifies signatures and fulfils orders idempotently, but creating Stripe checkout sessions requires wiring a Stripe provider (the local checkout is disabled when `PAYMENTS_MODE=stripe`).
- **No email provider is configured.** Password reset links are shown in development only; connect an email service to deliver them in production.
- Rate limiting is per-instance in memory; use Redis for multi-instance deployments.
- Course media uses the existing image assets; lesson video playback supports any `videoUrl` a creator provides.
- The app is fully dynamic (personalized header reads the session cookie on every page). Enable Cache Components/PPR if you need partial static shells.
