# Kitchen Fitters App (prototype)

A lightweight companion app for kitchen fitting projects: a daily update feed
(fitter → customer/designer/PM) and a per-project document library (drawings,
appliance specs, fitting instructions). Real-time group chat is intentionally
left to an existing tool (WhatsApp/Teams/Slack) rather than rebuilt here.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Prisma 7 + SQLite (via the `better-sqlite3` driver adapter) — single-file
  database, no external services needed to run the prototype
- Plain `fs` storage for uploaded photos/documents under `uploads/`, served
  through an access-controlled route handler (`/files/[...path]`)

## Getting started

```bash
npm install
npm run db:seed   # creates demo users + a sample project
npm run dev
```

Open http://localhost:3000 — you'll land on `/login`, which lists the seeded
demo users (customer, fitter, designer, project manager). Auth is a "pick a
user" prototype login (signed cookie, no password) — swap in a real auth
provider before using this with real users.

## Data model

- `User` (role: CUSTOMER | FITTER | DESIGNER | PM)
- `Project` + `ProjectMember` — who can see a given project
- `DailyUpdate` (+ `Photo`) — posted by fitters, visible to everyone on the
  project
- `Document` (+ self-relation `linkedFrom`/`linkedInstructions`) — drawings,
  appliance specs, fitting instructions, contracts; an appliance doc can link
  to its fitting-instructions doc

## Access rules implemented

- Only project members can see a project, its updates, or its documents
- Only fitters can post daily updates
- Customers can view documents/updates but cannot upload
- Uploaded files are served through `/files/...`, which checks project
  membership before returning the file — they are not in `public/`

## Known limitations (prototype, not production-ready)

- Login is a demo user-picker, not real authentication
- No email/push notifications when a new update or document is posted
- No file size limits or virus scanning on uploads
- SQLite is fine for a single small deployment; swap to Postgres (Prisma
  supports this with a different driver adapter) before scaling beyond one
  server/instance
