# CareSpring HMS – Hospital Management System

A beginner-friendly but professionally designed full-stack web app for managing **patients, doctors and appointments**, built with Next.js, Prisma and PostgreSQL (Neon).

> **Demo only.** Use fictional data. This project is not secure or compliant enough for real patient data (see [Security and privacy limits](#security-and-privacy-limits)).

New to all this? Start with **[BEGINNER_GUIDE.md](./BEGINNER_GUIDE.md)**. It explains every step from installing Node.js to deploying on Vercel, walks through the code, and contains 30 interview questions.

## Features

- **Dashboard**: live statistics, today's appointments, upcoming appointments, a 7-day chart, status overview, recent registrations and quick actions. Every number comes from the database.
- **Patients**: register, list, search (name, email or ID like `PAT-0001`), view, edit, delete with confirmation.
- **Doctors**: add, profile-card grid, search (name, specialty or `DOC-0001`), view, edit, delete with confirmation, profile pictures with initials fallback.
- **Appointments**: book (patient + available doctor + date + time + reason), filter by date and status, update status inline. Double-booking the same doctor at the same time is blocked.
- **Admin login** (Auth.js credentials + bcrypt), protected pages and protected server actions.
- Loading, empty and error states, toast notifications, confirmation dialogs, validation messages, responsive layout, collapsible sidebar.

## Tech stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 14 (App Router) + React 18 + TypeScript |
| Styling | Tailwind CSS, shadcn/ui-style components (Radix UI), Lucide icons |
| Database | PostgreSQL on Neon, accessed through Prisma 5 |
| Forms and validation | React Hook Form + Zod |
| Auth | Auth.js (next-auth v4) with email + password |
| Toasts | Sonner |
| Hosting | Vercel |

## Quick start (local)

```bash
# 1. Install dependencies
npm install

# 2. Create your .env file and fill in the Neon connection strings
cp .env.example .env          # Windows (cmd): copy .env.example .env

# 3. Create the tables and fill them with sample data
npx prisma migrate deploy
npm run db:seed

# 4. Start the app
npm run dev                   # open http://localhost:3000
```

Log in with the `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` from your `.env` (defaults: `admin@example.com` / `ChangeMe-12345`).

The full explanation, including how to get the Neon connection strings, is in the beginner guide.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm run db:migrate` | Create and apply a new migration while developing (`prisma migrate dev`) |
| `npm run db:deploy` | Apply existing migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Reset sample data and create the admin user |
| `npm run db:studio` | Open Prisma Studio, a visual database browser |
| `npm run db:reset` | Drop everything, re-run migrations, re-seed (development only!) |

## Folder structure

```
prisma/
  schema.prisma          Database blueprint (models, enums, relations)
  migrations/            SQL files that create the tables
  seed.ts                Sample data + admin user
src/
  middleware.ts          Redirects visitors who are not logged in to /login
  app/
    layout.tsx           Root layout: font + toast container
    login/               Login page and form
    api/auth/            Auth.js route handler
    (app)/               All pages that need login
      layout.tsx         Loads the session and wraps pages in the sidebar/top bar
      page.tsx           Dashboard
      patients/ doctors/ appointments/ settings/
  actions/               Server Actions: create / update / delete (the "backend")
  validations/           Zod schemas shared by browser and server
  components/
    ui/                  Buttons, inputs, cards, dialog (design system)
    layout/              Sidebar + top bar
    shared/              Search form, empty state, avatars, delete button...
    patients/ doctors/ appointments/ dashboard/   Feature components
  lib/
    prisma.ts            The one shared database client
    auth.ts              Login rules + requireAdmin()
    dashboard.ts         Dashboard database queries
    dates.ts utils.ts constants.ts   Helpers
  types/                 Shared TypeScript types
```

## Security and privacy limits

This is a learning project. It is **not** production-ready for real patient data:

- Only fictional data should be stored. Real health data is regulated (HIPAA, GDPR, and others).
- There is a single admin role; no per-user permissions, audit trail or access logging.
- No rate limiting on login, no two-factor authentication, no password reset.
- Data in the database is not encrypted at the application level.
- The demo seed creates a known admin password. Always set your own `SEED_ADMIN_PASSWORD`, and set `SHOW_DEMO_CREDENTIALS="false"` on any public deployment.
- Double-booking protection is checked in code, not with a database constraint, so two requests at the exact same instant could in theory both pass.

What *is* in place: passwords hashed with bcrypt, secrets only in environment variables, all database access on the server, every Server Action checks the login and validates input with Zod, and destructive actions need confirmation.

## What was verified and what you must verify

The project was written in an environment **without internet access**, so `npm install`, `prisma generate`, the database connection and `next build` could not be run there. What was checked: all 61 TypeScript files parse without syntax errors, and the date helpers were run and tested.

Please run these yourself on first use:

1. `npm install` finishes without errors.
2. `npm run build` passes (this runs the TypeScript and lint checks). If it reports a type error, the message tells you the file and line.
3. `npx prisma migrate deploy` creates the tables. (If Prisma says the migration drifted, run `npx prisma migrate dev --name init` instead.)
4. `npm run db:seed`, then log in and click through the pages.
5. Create, edit and delete a patient, a doctor and an appointment, and try booking the same doctor at the same time twice.

## License

Free to use for learning and portfolio projects.
