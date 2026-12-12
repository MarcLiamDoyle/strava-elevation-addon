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
  through an access-controlled route handler (`/files/photos/<id>`,
  `/files/documents/<id>`)

## Getting started

```bash
npm install     # also generates the Prisma client
npm run setup   # creates the SQLite database and loads demo data
npm run dev
```

No `.env` is needed: the database defaults to `dev.db` in this folder. Copy
`.env.example` to `.env` to point it somewhere else. For a production build,
run `npm run build && npm start`.

Open http://localhost:3000 — you'll land on `/login`, which lists the seeded
demo users (customer, fitter, designer, project manager). Login is a "pick a
user" prototype: the session cookie simply holds the user's id, unsigned and
with no password, so anyone can act as any user. Replace it with a real auth
provider before using this with real people.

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
- Uploaded files are not in `public/`. `/files/...` looks the file up by its
  record id, checks project membership, and sends it with an explicit
  Content-Type and `X-Content-Type-Options: nosniff`

## Uploads

- Photos: JPG, PNG, WebP or GIF, up to 15MB each, 6 per update
- Documents: PDF, images, Word, Excel or DWG/DXF, up to 25MB
- Images and PDFs open in the browser; other types download
- Document links can be pasted with or without `https://`; only web
  addresses are accepted
- Limits live in `src/lib/upload-types.ts`; the Server Action body limit in
  `next.config.ts` must stay above the largest allowed update

## Known limitations (prototype, not production-ready)

- Login is a demo user-picker with an unsigned cookie, not real authentication
- No email/push notifications when a new update or document is posted
- No virus scanning on uploads
- Times are shown in UK time (Europe/London)
- SQLite is fine for a single small deployment; swap to Postgres (Prisma
  supports this with a different driver adapter) before scaling beyond one
  server/instance
