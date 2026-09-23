# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ Approval required before code changes

Do NOT modify, create, or delete any code files without explicit approval.

When asked to review, suggest, or plan something:
1. Present findings/suggestions first
2. Wait for explicit approval or disapproval on each suggestion
3. Only make the change after approval is given

This applies to all changes — small fixes included, not just major features.

## Things to avoid

- Don't bypass role middleware for "convenience" routes
- Don't send invite emails synchronously, blocking the request — **note:** the current code does send invites synchronously inside the request (see Backend architecture below); flag this rather than silently "fixing" it, since it needs an explicit decision on a queue/job approach
- Don't hardcode SMTP credentials — use env vars
- Don't edit an applied migration; schema changes go through new migrations
- Don't bypass `canManageEvent` on event-mutating handlers — `allowRoles` alone does not scope access to a particular event

## Overview

Invyte is an event invitation and RSVP platform with two separate npm projects. There is no workspace tooling, so run each command from its own directory.

- `backend/` is an Express 5 API (CommonJS) using Knex and PostgreSQL, with JWT auth, Nodemailer email, and `.ics` generation through the `ics` package.
- `frontend/invyte-app/` is a React 19 + Vite SPA (ESM) styled with Tailwind v4 and DaisyUI.

The root `package.json` only contains a stray `react-router-dom` dependency. It is not the app.

## User roles

- **admin** — create/manage all accounts, update user info & passwords, manage events (same event permissions as host)
- **host** — create events, invite guests, manage event details, track RSVPs
- **cohost** — same event-management permissions as host, scoped to specific event(s). **Confirmed:** implemented as the `event_cohosts` join table (event_id, user_id), not a global role. `allowRoles(...)` handles the three global roles (`admin`, `host`, `user`); per-event access is enforced separately by `canManageEvent(event, user)` in `controllers/eventController.js`.
- **user** — view invites, RSVP, search events, update own profile/password

## Commands

Backend (run from `backend/`; needs `backend/.env` with `DB_*`, `JWT_SECRET`, `EMAIL_USER`, `EMAIL_PASSWORD`, `FRONTEND_URL`):

- `npm run dev` starts nodemon on `src/server.js`. The port comes from `PORT` and defaults to 8001, but the frontend expects **8000**.
- `npm run runServer` **drops all data**: it rolls back every migration, re-migrates, reseeds, then starts dev.
- `npm run resetServer` does the same rollback, migrate, and seed without starting the server.
- `npx knex migrate:latest`, `npx knex migrate:rollback`, `npx knex seed:run`, `npx knex migrate:make <name>`
- `npm test` runs Jest with supertest. No test files exist yet. To run one file: `npx jest path/to/file.test.js`.
- Seeded logins all use the password `password123`: `admin@invyte.com`, `host@invyte.com`, `user@invyte.com`.

Postgres, plus a backend container on port 8000: `docker compose up` from the repo root. The DB user, password, and database are all `invyte`, and the password is `invyte_password`.

Frontend (run from `frontend/invyte-app/`):

- `npm run dev` starts the Vite server on :5173. The backend CORS config hard-codes this origin with `credentials: true`.
- `npm run build`, `npm run lint`
- `npm test` runs Vitest with jsdom and globals, using setup file `src/test/setup.js`. To run one test: `npx vitest run path/to/file.test.jsx` or `npx vitest -t "name"`.

## Backend architecture

The request flow is `routes/` → `middleware` → `controllers/` → `repositories/` → `db.js` (Knex).

- **Repositories** hold all Knex queries and are thin functions. Controllers never call `db` directly.
- **Auth**: `middleware/auth.js` reads the JWT from the **`token` httpOnly cookie**, not an Authorization header, and sets `req.user` (id and role). JWT payload carries at least user id + role.
- **Global roles** (`admin`, `host`, `user`) are enforced at the route level with `allowRoles(...)` from `middleware/permissions.js`.
- **Cohosts are not a global role.** They are rows in the `event_cohosts` join table (event_id, user_id). The per-event ownership check is `canManageEvent(event, user)` in `controllers/eventController.js`: the user must be an admin, the event's host, or a cohost. Any new event-mutating handler must call it, because `allowRoles` alone does not scope access to a particular event.
- **Admin routes** (`/api/admin/*`) partly duplicate the event CRUD in `adminController`, so a change to event behavior may need to be made in both controllers.
- **Share codes**: every event has a `share_code`. `GET /api/events/share/:shareCode` is **unauthenticated**, and so is `GET /api/rsvps/confirmation/:confirmationNumber`. Invite emails link to `${FRONTEND_URL}/invite/<share_code>`.
- **Email** (`email/emailService.js`) uses a Gmail transport and sends plain-text invite and RSVP confirmation emails. Invites are sent synchronously inside the request (see "Things to avoid" above).
- **Calendar**: `calendar/calendarService.js` builds `.ics` files (via the `ics` package), served at `GET /api/events/:id/calendar`. `.ics` files should reflect event date/time/location/timezone accurately.
- **Audit logs**: `auditRepository.createLog` records admin and event actions, readable under `/api/admin/audit-logs`.
- **Errors**: `middleware/errorHandler.js` returns 500 with `err.message`, so controllers should `next(err)` for unexpected failures and return explicit 4xx responses themselves.

## Frontend architecture

- `routes/AppRoutes.jsx` holds every route. `ProtectedRoute` takes a `requiredRole` prop, which can be a string or an array. `/invite/:shareCode` (`pages/InviteLanding.jsx`) is the public landing page reached from invite emails.
- `context/AuthContext.jsx` holds the session: it calls `/auth/me` on load and keeps the user and role. `context/EventContext.jsx` wraps the RSVP form.
- API calls are raw `fetch` with `credentials: 'include'`, which is required for the cookie auth. There is no shared client, and the base URL is inconsistent:
  - `api/auth.js` exports `BASE_URL = VITE_API_URL || 'http://localhost:8000/api'`. Its own functions append `auth/...` with no leading slash, while other files append `/events/...`.
  - `AuthContext.jsx` hard-codes `http://localhost:8000/api`.
  - Check these when changing `VITE_API_URL` (set in `frontend/invyte-app/.env`).
- Event creation and editing use `components/events/Eventformwithpreview.jsx` together with `Eventpreview.jsx`. The preview is intended to match what `InviteLanding` renders. `pages/CreateEvent.jsx` is currently unrouted.
- CSV and ICS export for hosts are done client-side in `utils/exportToCsv.js` and `utils/exportToIcs.js`.

## Themes (in flux)

There are two theme mechanisms right now:

- `events.theme` is a nullable **string key** into the frontend map `components/events/eventThemes.js` (`dinner`, `conference`, `ceremony`, …).
- A separate `themes` DB table (`name`, `description`, `css_file`) with `/api/themes` endpoints (admin-only create and delete) exists, but events do not reference it by FK.

**Confirm which approach is intended before extending themes.** The intended target design (per the original product spec, not yet reconciled with the code above):

- Themes are admin-managed global presets; hosts select from existing themes, they don't create their own.
- Theme applies per-event only — no host-level default across multiple events.
- Theme scope for now: colors, font, and border style only — no images/logos/backgrounds (schema should stay open to extension).
- Schema direction: `themes` table (id, name, style attributes — primary_color, secondary_color, background_color, font_family, border_style, border_radius/width, granularity TBD) with `events.theme_id` FK into it. Admin CRUD on themes; host-facing read-only list endpoint for selection.
- Style values should map to CSS variables (e.g. `--theme-primary`, `--theme-font`, `--theme-border`) for both the React landing/RSVP page and the email template (inline styles for email, since most clients don't support CSS variables or external stylesheets reliably).
- Host preview should reuse the same rendering component/template as the live landing page, to avoid drift.

This target design does **not** match the current `events.theme` string-key / unreferenced `themes` table split — reconcile before building further.

## Migrations

Migrations are timestamped files in `backend/migrations/` and seeds are ordered `01_`–`03_` in `backend/seeds/`. Schema changes go through new migrations; don't edit an applied migration. The only Knex environment is `development`.

## Open questions

- Does an event-detail update auto-trigger a resend of invite emails, or is that a manual host action?
- Is CSV export scoped per-event (guest list for one event) or admin-wide reporting? What columns beyond RSVP status are expected (meal choice, plus-ones/capacity)?
- Reconcile the two theme mechanisms against the target design above.
- Should invite email sending move off the synchronous request path onto a queue/job?