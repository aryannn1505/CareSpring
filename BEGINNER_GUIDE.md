# Beginner Guide – CareSpring Hospital Management System

This guide assumes you know almost nothing about setting up a full-stack project. Follow it from top to bottom.

**Contents**

1. [Prerequisites](#part-1-prerequisites)
2. [Running the project locally](#part-2-running-the-project-locally)
3. [Neon database connection](#part-3-neon-database-connection)
4. [Deploying to Vercel](#part-4-deploying-to-vercel)
5. [Environment variables](#part-5-environment-variables)
6. [Understanding the code](#part-6-understanding-the-code)
7. [Interview preparation](#part-7-interview-preparation)

---

## Part 1: Prerequisites

### The tools, in plain words

| Tool | What it is |
| --- | --- |
| **Node.js** | A program that lets you run JavaScript outside the browser. Next.js, Prisma and every tool in this project run on it. |
| **npm** | "Node Package Manager". It comes with Node.js and downloads the libraries (packages) a project needs, listed in `package.json`. |
| **VS Code** | A free code editor with a built-in terminal. |
| **Git** | A tool that tracks changes to your code and lets you upload it to GitHub. |
| **PostgreSQL** | A database: software that stores data in tables (rows and columns) and lets you query it with SQL. |
| **Prisma** | An ORM (Object-Relational Mapper). You describe your tables in `schema.prisma`, and Prisma gives you TypeScript functions like `prisma.patient.findMany()` instead of hand-written SQL. |
| **Neon** | A company that hosts PostgreSQL databases in the cloud, so you don't install a database on your computer. It has a free plan. |
| **Vercel** | A hosting platform (made by the creators of Next.js) that builds your project from GitHub and puts it on the internet. |

### Install Node.js

1. Go to <https://nodejs.org> and download the **LTS** version (Long Term Support). Version 20 or newer is fine.
2. Run the installer and accept the defaults.
3. Open a new terminal (Command Prompt, PowerShell or Terminal) and check:

```bash
node -v     # should print something like v20.x.x or v22.x.x
npm -v      # should print something like 10.x.x
```

If you see "command not found", close and reopen the terminal, or restart the computer.

### Install VS Code

Download from <https://code.visualstudio.com>, install, and open it. Optional but helpful extensions (click the square icon in the left bar): **Prisma**, **Tailwind CSS IntelliSense**, **ESLint**.

### Install Git

1. Download from <https://git-scm.com/downloads> and install with default options.
2. Check it:

```bash
git --version
```

3. Tell Git who you are (once):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

---

## Part 2: Running the project locally

### 1. Get the project

If you received a ZIP file, unzip it. If it is on GitHub, clone it:

```bash
git clone https://github.com/YOUR-USERNAME/hospital-management-system.git
```

### 2. Open it in VS Code

In VS Code choose **File → Open Folder...** and select the project folder (the one that contains `package.json`).

### 3. Open the integrated terminal

Press <kbd>Ctrl</kbd>+<kbd>`</kbd> (backtick), or use **Terminal → New Terminal**. It opens already inside your project folder. All commands below are typed there.

### 4. Install dependencies

```bash
npm install
```

This reads `package.json`, downloads everything into a `node_modules` folder, and automatically runs `prisma generate` (which creates the TypeScript database client). It can take a few minutes.

### 5. Create a Neon account

1. Go to <https://neon.tech> and click **Sign up** (GitHub or Google login works).
2. Follow the first-time prompts.

### 6. Create a PostgreSQL database in Neon

1. Click **Create project** (or **New project**).
2. Name it `hospital-management`, pick the region closest to you, and keep the default Postgres version.
3. Click **Create**. Neon creates a database called `neondb` for you.

### 7. Find the connection string

1. On the project dashboard click the **Connect** button.
2. You will see a connection string like `postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/neondb?sslmode=require`.
3. There is a **Connection pooling** toggle. You need **both** versions:
   - **Pooled** (toggle ON): the host contains `-pooler`. This is your `DATABASE_URL`.
   - **Direct** (toggle OFF): the host has no `-pooler`. This is your `DIRECT_URL`.
4. Use the copy button. Make sure you copy the real password (if it is hidden, use the "show password" option).

Part 3 explains the difference in detail.

### 8. Create the `.env` file

A `.env` file stores secrets and settings. In the terminal:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows Command Prompt
copy .env.example .env
```

### 9. Configure the variables

Open `.env` in VS Code and replace the placeholders:

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://USER:PASSWORD@ep-xxxx.REGION.aws.neon.tech/neondb?sslmode=require"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="paste-a-random-string-here"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="choose-a-password-here"
SHOW_DEMO_CREDENTIALS="true"
```

- Paste Neon's pooled string into `DATABASE_URL` and add `&pgbouncer=true&connect_timeout=15` at the end if it isn't there.
- Paste the direct string into `DIRECT_URL`.
- Generate `NEXTAUTH_SECRET` with this command and paste the output:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### 10. Run the migrations (create the tables)

```bash
npx prisma migrate deploy
```

This runs the SQL in `prisma/migrations/` against Neon and creates the `Patient`, `Doctor`, `Appointment` and `AdminUser` tables. You can look at them with `npm run db:studio`.

> When you later change `schema.prisma`, use `npm run db:migrate` (`prisma migrate dev`) to generate a new migration.

### 11. Seed the database

```bash
npm run db:seed
```

This inserts 12 fictional patients, 8 doctors, around 45 appointments around today's date, and your admin account.

### 12. Start the development server

```bash
npm run dev
```

### 13. Open the app

Open <http://localhost:3000> in your browser. You'll be redirected to the login page. Sign in with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`. Stop the server any time with <kbd>Ctrl</kbd>+<kbd>C</kbd>.

---

## Part 3: Neon database connection

### How Neon works

Neon runs PostgreSQL for you in the cloud. Your app (on your laptop or on Vercel) connects to it over the internet using a **connection string**. Neon "scales to zero": if nobody uses the database for a few minutes it sleeps and wakes up on the next request, which makes the first query slightly slow. That is normal on the free plan.

### What a connection string contains

```
postgresql://alex:s3cret@ep-cool-fog-123456-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
└───────┘    └──┘ └────┘ └──────────────────────────────────────────────────┘ └──────┘ └────────────┘
 protocol    user password                     host                           database   options
```

- **protocol**: `postgresql://`, "this is a PostgreSQL database".
- **user and password**: the database login. Treat it like a password.
- **host**: where the database lives. `-pooler` in the name means the pooled endpoint.
- **database**: the name (`neondb`).
- **options**: `sslmode=require` forces an encrypted connection.

### Pooled vs direct connections

Every connection to PostgreSQL uses memory. A serverless host like Vercel starts many short-lived copies of your app, and each could open its own connection, which would quickly exhaust the database.

- **Pooled connection** (`-pooler`): goes through **PgBouncer**, a middleman that shares a small number of real connections between many clients. Best for the running app. Add `pgbouncer=true` so Prisma knows it's talking to PgBouncer.
- **Direct connection**: talks straight to PostgreSQL. Needed for **migrations**, because they use features PgBouncer doesn't support.

### How Prisma uses both

In `prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled: used by the app's queries
  directUrl = env("DIRECT_URL")     // direct: used by prisma migrate
}
```

Prisma automatically uses `directUrl` for migration commands and `url` for normal queries.

### Example `.env` (placeholders only)

```env
DATABASE_URL="postgresql://USER:PASSWORD@ep-your-endpoint-pooler.REGION.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connect_timeout=15"
DIRECT_URL="postgresql://USER:PASSWORD@ep-your-endpoint.REGION.aws.neon.tech/neondb?sslmode=require"
```

### Troubleshooting connection errors

| Error message | Likely cause and fix |
| --- | --- |
| `Environment variable not found: DATABASE_URL` | The `.env` file is missing, misnamed (it must be exactly `.env`), or in the wrong folder (it belongs next to `package.json`). |
| `P1001: Can't reach database server` | Wrong host, no internet, or the database was asleep. Retry after a few seconds. Check you copied the whole host name. |
| `P1000: Authentication failed` | Wrong user or password. Copy the string again from Neon. If the password has special characters (`@`, `#`, `/`), they must be URL-encoded. Easiest fix: reset the password in Neon and use the new string. |
| `P1017: Server has closed the connection` | Neon was waking up. Run the command again. |
| `prepared statement "s0" already exists` | You used the pooled string for migrations or forgot `pgbouncer=true`. Use `DIRECT_URL` for migrations and keep `pgbouncer=true` on `DATABASE_URL`. |
| `P3009 / P3018` migration failed | The database already has conflicting tables. In development only, run `npm run db:reset`. |
| `SSL connection is required` | Make sure `?sslmode=require` is in the string. |
| Login says "Incorrect email or password" | You haven't run the seed yet, or you changed `SEED_ADMIN_*` after seeding. Run `npm run db:seed` again. |

After editing `.env`, **restart** `npm run dev` because env files are read at startup.

---

## Part 4: Deploying to Vercel

### 1. Create a GitHub account

Sign up at <https://github.com> if you don't have one.

### 2. Create a GitHub repository

1. Click the **+** (top right) → **New repository**.
2. Name: `hospital-management-system`. Choose **Public** or **Private**. **Do not** tick "Add a README" (the project has one).
3. Click **Create repository**. GitHub shows you the commands, which are below.

### 3. Push the project to GitHub

First check that `.env` will **not** be uploaded:

```bash
git status
```

`.env` must not appear in the list (it is listed in `.gitignore`). `.env.example` should appear; that is fine because it contains only placeholders.

Then, in the project folder:

```bash
git init
git add .
git commit -m "Initial commit: hospital management system"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/hospital-management-system.git
git push -u origin main
```

GitHub may ask you to sign in with a browser or a personal access token the first time.

### 4. Create a Vercel account

Go to <https://vercel.com/signup> and choose **Continue with GitHub**.

### 5. Import the repository

1. On the Vercel dashboard click **Add New... → Project**.
2. Find `hospital-management-system` in the list and click **Import**. (If it isn't listed, click **Adjust GitHub App Permissions** and allow access to the repo.)
3. Vercel detects **Next.js** automatically. Leave the build settings alone.

### 6. Configure environment variables

Before clicking Deploy, open **Environment Variables** on the same page and add each of these (name on the left, value on the right):

| Name | Value |
| --- | --- |
| `DATABASE_URL` | Neon **pooled** string (with `&pgbouncer=true`) |
| `DIRECT_URL` | Neon **direct** string |
| `NEXTAUTH_SECRET` | a long random string (generate a new one) |
| `NEXTAUTH_URL` | `https://your-project.vercel.app` (you can add this after the first deploy once you know the real address) |
| `SHOW_DEMO_CREDENTIALS` | `false` for a public site |

You can also add them later at **Project → Settings → Environment Variables** (then redeploy).

### 7. Connect the Neon database

You already did this with the two connection strings above, so you're connected. (Alternative: in the Vercel project open **Storage**, add the **Neon** integration, and Vercel creates `DATABASE_URL`-style variables for you. If you use that, still make sure the names match the table above.)

### 8. Prisma generation and production migrations

The project's `package.json` handles both for you:

```json
"postinstall": "prisma generate",
"vercel-build": "prisma generate && prisma migrate deploy && next build"
```

- `prisma generate` creates the database client. Vercel caches dependencies, so it also runs after install.
- `prisma migrate deploy` applies the migration files to your Neon database on every deployment (it only runs the ones not yet applied).
- Vercel runs `vercel-build` automatically if it exists.

### 9. Deploy

Click **Deploy**. Wait 1–3 minutes while Vercel installs, builds and publishes. The page shows confetti and a link such as `https://hospital-management-system-xxxx.vercel.app`.

### Seed production data (once)

The deploy creates empty tables. To add the sample data and admin user, run the seed **from your own computer** against the Neon database (your local `.env` already points to Neon, so this is the same command as before):

```bash
npm run db:seed
```

If your local `.env` points to a different database, temporarily put the production strings in it first. Never commit it.

### 10. Verify the deployment

1. Open the Vercel URL. You should see the login page.
2. Log in with your seeded admin account.
3. Check the dashboard shows numbers, register a test patient, then delete it.
4. If something fails, open **Project → Deployments → (latest) → Logs** (build logs) or **Logs** in the top menu (runtime logs).

### 11. Automatic redeployment

Vercel watches your GitHub repository. Every time you push to `main`, it rebuilds and redeploys:

```bash
git add .
git commit -m "Describe your change"
git push
```

Pushes to other branches (and pull requests) create temporary **preview deployments** with their own URLs.

### Common deployment errors

| Problem | Fix |
| --- | --- |
| Build fails: `Environment variable not found: DATABASE_URL` or `DIRECT_URL` | Add both variables in Vercel **Settings → Environment Variables**, tick Production/Preview/Development, then **Redeploy**. |
| Build fails: `@prisma/client did not initialize yet` | Prisma client wasn't generated. Make sure `postinstall` and `vercel-build` exist in `package.json`, then redeploy. |
| `P1001 can't reach database` during build | Check the strings; make sure the Neon project isn't paused or deleted. |
| TypeScript or ESLint error in the build log | Read the file and line in the message. Run `npm run build` locally to reproduce and fix it. |
| Login page loops or says "NO_SECRET" | `NEXTAUTH_SECRET` is missing. Add it and redeploy. |
| Login redirects to `localhost` | `NEXTAUTH_URL` is still `http://localhost:3000`. Set it to your Vercel URL and redeploy. |
| Doctor photos don't show | The host must be listed in `next.config.mjs` (`images.remotePatterns`). The app falls back to initials if an image fails. |
| Pages show old data | Pages in this project are dynamic. If you changed this, make sure they still use `export const dynamic = "force-dynamic"`. |

---

## Part 5: Environment variables

### What `.env` and `.env.example` are

- `.env` holds **your real secrets** (database passwords, auth secret). It stays on your computer only.
- `.env.example` is a **template with fake placeholder values**. It is committed to GitHub so anyone who clones the project knows which variables to create.

### Required variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Neon connection used by the app |
| `DIRECT_URL` | Direct Neon connection used by Prisma migrations |
| `NEXTAUTH_URL` | The public address of your app (`http://localhost:3000` locally) |
| `NEXTAUTH_SECRET` | Random string used to sign login cookies |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Admin account created by `npm run db:seed` |
| `SHOW_DEMO_CREDENTIALS` | `true` shows a hint on the login page, `false` hides it |

### Why secrets must never go to GitHub

Anyone who finds your database URL can read, change or delete all your data. Bots scan GitHub constantly for leaked keys, and deleting a file later does **not** remove it from Git history. This project's `.gitignore` contains:

```
.env
.env.local
.env.*.local
```

so Git ignores them. If you ever commit a real secret by accident: **change that password/secret immediately** (reset the Neon password, generate a new `NEXTAUTH_SECRET`), then clean up.

Also remember: variables **without** the `NEXT_PUBLIC_` prefix are only available on the server. That is why database credentials are never exposed to the browser.

---

## Part 6: Understanding the code

### The big picture

```
Browser (React components)
   │  1. user clicks "Register patient"
   ▼
Server Action  (src/actions/patient-actions.ts)  ← runs on the server
   │  2. checks login, validates with Zod
   ▼
Prisma Client  (src/lib/prisma.ts)
   │  3. turns prisma.patient.create(...) into SQL
   ▼
PostgreSQL on Neon
```

There is no separate backend server. Next.js runs both the pages and the server code.

### How Next.js routing works

Folders inside `src/app` become URLs. A file named `page.tsx` is the page for that folder.

| File | URL |
| --- | --- |
| `src/app/(app)/page.tsx` | `/` (dashboard) |
| `src/app/(app)/patients/page.tsx` | `/patients` |
| `src/app/(app)/patients/new/page.tsx` | `/patients/new` |
| `src/app/(app)/patients/[id]/page.tsx` | `/patients/abc123` (the `[id]` part is a variable) |
| `src/app/(app)/patients/[id]/edit/page.tsx` | `/patients/abc123/edit` |
| `src/app/login/page.tsx` | `/login` |

- `(app)` in parentheses is a **route group**: it groups pages that share a layout without adding `/app` to the URL.
- `layout.tsx` wraps all pages below it. `src/app/(app)/layout.tsx` adds the sidebar and top bar around every dashboard page.
- `loading.tsx`, `error.tsx` and `not-found.tsx` are special files shown while loading, on crashes, and when `notFound()` is called.
- Inside `[id]/page.tsx` the id arrives as `params.id`.

### Server Components vs Client Components

By default every component is a **Server Component**: it runs on the server, can talk to the database directly, and sends finished HTML to the browser. That's **server-side rendering (SSR)**.

A file that starts with `"use client";` is a **Client Component**: it also runs in the browser, so it can use `useState`, click handlers and form libraries. We only use client components where needed: forms (`patient-form.tsx`), the sidebar (`app-shell.tsx`), the delete button, and the status dropdown.

Example of a Server Component reading the database, from `src/app/(app)/patients/page.tsx`:

```tsx
export default async function PatientsPage({ searchParams }) {
  const patients = await prisma.patient.findMany({ where, orderBy: { registeredAt: "desc" } });
  return ( /* JSX that displays patients */ );
}
```

The page function is `async`, so it can simply `await` the database. No `useEffect`, no loading state juggling, and the database password never reaches the browser.

### How React components work

A component is a function that returns JSX (HTML-like syntax). Props are its inputs. Look at `src/components/dashboard/stat-card.tsx`: it takes `label`, `value`, `hint`, `icon` and `tone`, and the dashboard reuses it four times with different values.

### How Tailwind CSS works

Instead of writing CSS files, you add small utility classes directly in the JSX:

```tsx
<div className="rounded-2xl border border-slate-200 bg-white shadow-card p-5">
```

`rounded-2xl` = big rounded corners, `p-5` = padding, `bg-white` = white background. Responsive prefixes apply from a screen width up: `sm:grid-cols-2 lg:grid-cols-4` means 1 column on phones, 2 on tablets, 4 on desktops. Our custom colors (`brand`, `ink`) are defined in `tailwind.config.ts`, so the whole app shares one palette. The helper `cn()` in `src/lib/utils.ts` combines class names.

### How forms submit data (React Hook Form)

`src/components/patients/patient-form.tsx`:

```tsx
const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
  useForm<PatientFormValues>({ resolver: zodResolver(patientSchema), defaultValues });
```

- `register("fullName")` connects an `<input>` to the form.
- `handleSubmit(onSubmit)` runs validation first. Only if everything is valid does it call your `onSubmit`.
- `errors.fullName?.message` is the red message under the field.
- `isSubmitting` is `true` while `onSubmit` is running, so we show a spinner.

### How Zod validates data

`src/validations/patient.ts` describes what valid data looks like:

```ts
export const patientSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the patient's full name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  // ...
});
export type PatientFormValues = z.infer<typeof patientSchema>;
```

The **same schema** is used in two places:

1. In the browser through `zodResolver`, so users see errors immediately.
2. On the server inside the Server Action with `patientSchema.safeParse(values)`. This matters because anyone can bypass the browser and send fake requests, so the server must never trust incoming data.

### How Server Actions work

`src/actions/patient-actions.ts` begins with `"use server"`. Every function exported from it can be **called from a client component like a normal function**, but Next.js secretly turns the call into a POST request to the server and runs the function there:

```ts
export async function createPatient(values: PatientFormValues): Promise<ActionResult<{ id: string }>> {
  await requireAdmin();                              // must be logged in
  const parsed = patientSchema.safeParse(values);    // validate again on the server
  if (!parsed.success) return { success: false, error: "...", fieldErrors: ... };
  const patient = await prisma.patient.create({ data: toPatientData(parsed.data) });
  revalidatePath("/patients");                       // refresh cached pages
  return { success: true, message: "Patient registered", data: { id: patient.id } };
}
```

Every action returns the same `ActionResult` shape (`src/types/index.ts`), so the UI always knows how to show success or errors. We use Server Actions instead of API routes because they need less code. An API route (a file like `route.ts` exposing `/api/...`) would do the same job; this project only uses one, for Auth.js login (`src/app/api/auth/[...nextauth]/route.ts`).

### How Prisma communicates with PostgreSQL

1. You describe tables in `prisma/schema.prisma`.
2. `prisma migrate` turns that into SQL (`prisma/migrations/.../migration.sql`) and runs it on Neon.
3. `prisma generate` creates a typed client in `node_modules/@prisma/client`.
4. In code you write `prisma.patient.findMany(...)`. Prisma generates SQL, sends it to PostgreSQL through the connection string, and returns typed JavaScript objects.

`src/lib/prisma.ts` creates one shared client. (In development, Next.js reloads code often; without the global-variable trick we would open a new database connection on every reload.)

### How CRUD operations work

CRUD = **C**reate, **R**ead, **U**pdate, **D**elete.

| Operation | Where | Prisma call |
| --- | --- | --- |
| Create | `createPatient` | `prisma.patient.create({ data })` |
| Read (list) | `patients/page.tsx` | `prisma.patient.findMany({ where, orderBy })` |
| Read (one) | `patients/[id]/page.tsx` | `prisma.patient.findUnique({ where: { id } })` |
| Update | `updatePatient` | `prisma.patient.update({ where: { id }, data })` |
| Delete | `deletePatient` | `prisma.patient.delete({ where: { id } })` |

Doctors work the same way. Appointments have create + read + update status.

### Search and filters

The search box is a plain HTML `<form method="get">`. Submitting it loads `/patients?q=amelia`. The server page reads `searchParams.q` and builds a Prisma filter:

```ts
where = { OR: [ { fullName: { contains: query, mode: "insensitive" } }, ... ] }
```

`contains` becomes SQL `ILIKE '%amelia%'`. Typing `PAT-0003` is recognised by `parseIdSearch()` and matches `patientNumber = 3`. The appointment filters (date and status) work the same way through the URL, so filtered pages can be bookmarked.

### Preventing double booking

In `appointment-actions.ts`, before saving, `doctorIsBusy()` searches for another appointment with the **same doctor**, the **same date and time**, and a status that is **not CANCELLED**. If one exists we return an error shown under the Time field. Cancelled appointments free the slot.

### The date/time design decision

Appointment times are stored as "wall-clock UTC": 10:30 at the hospital is saved as `10:30Z`, and always displayed with `timeZone: "UTC"` (`src/lib/dates.ts`). That way the server (UTC) and every browser show the same hour. The trade-off is that the database values aren't true instants, which is fine for a single-location hospital but worth mentioning in an interview.

### How the dashboard fetches statistics

`src/lib/dashboard.ts` runs eight queries at once with `Promise.all`: `count()` for patients, doctors, appointments and today's appointments; `findMany({ take: 5 })` for recent patients; the next six scheduled appointments; `groupBy({ by: ["status"] })` for the status bar; and one query whose results are bucketed into the 7-day chart. The dashboard page (`src/app/(app)/page.tsx`) is a Server Component that calls `getDashboardData()` and renders the cards. Nothing is hardcoded. It uses `export const dynamic = "force-dynamic"` so it is rendered fresh on every visit, not frozen at build time.

### Authentication flow

1. `src/middleware.ts` runs before every page. If there is no login cookie, it redirects to `/login`.
2. `login-form.tsx` calls `signIn("credentials", { email, password })`.
3. Auth.js calls `authorize()` in `src/lib/auth.ts`, which finds the `AdminUser` and compares the password with `bcrypt.compare()` against the stored hash.
4. On success Auth.js sets a signed cookie (a JWT).
5. Server Actions call `requireAdmin()` so the database is protected even if someone calls the action without the UI.

### Walkthrough: registering a patient, from click to PostgreSQL

1. **Click.** The user fills in `/patients/new` and presses **Register patient**. That button is `type="submit"` inside the `<form onSubmit={handleSubmit(onSubmit)}>` in `src/components/patients/patient-form.tsx`.
2. **Browser validation.** React Hook Form runs `patientSchema` (through `zodResolver`). If a field is invalid, errors appear under the fields and nothing is sent.
3. **Call the action.** `onSubmit` runs `await createPatient(values)`. Behind the scenes Next.js sends the values to the server in a POST request.
4. **Server checks.** In `src/actions/patient-actions.ts`: `requireAdmin()` confirms the login cookie, then `patientSchema.safeParse(values)` validates again on the server.
5. **Convert.** `toPatientData()` turns the date text `"1991-03-14"` into a JavaScript `Date`.
6. **Prisma.** `prisma.patient.create({ data })` becomes an SQL `INSERT INTO "Patient" ...` sent through `DATABASE_URL` to Neon.
7. **PostgreSQL saves the row.** It generates the `id`, the auto-incrementing `patientNumber` (shown as `PAT-0013`), and `registeredAt`. If the email already exists, PostgreSQL rejects it (unique constraint), Prisma throws error `P2002`, and `handleDatabaseError()` turns it into a friendly message.
8. **Refresh.** `revalidatePath("/patients")` and `revalidatePath("/")` tell Next.js to reload those pages' data.
9. **Result.** The action returns `{ success: true, data: { id } }`. The form shows a green toast and `router.push("/patients/<id>")` opens the new patient's page, which loads the row back with `findUnique`.

---

## Part 7: Interview preparation

### Questions and answers

**1. Why did you use Next.js instead of plain React?**
Plain React only renders in the browser and has no built-in routing, server code or data fetching. Next.js adds file-based routing, server-side rendering, Server Actions and easy deployment. That let me keep frontend and backend in one project without a separate Express server.

**2. What is server-side rendering?**
The server runs the React components, fetches data and sends finished HTML to the browser, instead of sending an empty page and loading data afterwards. Pages appear faster, and secrets and database access stay on the server. My list pages are rendered this way.

**3. What is the difference between Server Components and Client Components?**
Server Components run only on the server (they can query the database, and their code isn't sent to the browser). Client Components start with `"use client"` and run in the browser, so they can use state, effects and event handlers. I use client components only for forms, the sidebar, the delete dialog and the status dropdown.

**4. What is Prisma?**
Prisma is an ORM. I define my tables in `schema.prisma`, and Prisma generates migrations and a type-safe client, so I write `prisma.patient.findMany()` instead of raw SQL and TypeScript warns me about wrong field names.

**5. Why use PostgreSQL?**
Hospital data is structured and relational (patients, doctors, appointments). PostgreSQL provides strong consistency, foreign keys, unique constraints, enums and powerful querying. It is free, popular and widely used in production.

**6. What is Neon?**
Neon is a serverless hosted PostgreSQL service. I don't install or manage a database. It has a free tier, branching, and pooled connections that suit Vercel's serverless functions.

**7. What is an API?**
An Application Programming Interface is a defined way for programs to talk to each other, typically over HTTP: one side sends a request (such as "create patient" plus data) and the other sends back a response. Auth.js exposes API routes under `/api/auth`.

**8. What are Server Actions?**
Functions marked `"use server"` that run on the server but can be called directly from components. Next.js handles the HTTP request for me. I use them for all create, update and delete operations.

**9. Server Actions or API routes: why did you choose Server Actions?**
For a form-driven app they need less boilerplate (no manual `fetch`, URLs or JSON parsing) and are type-safe end to end. API routes are better when external clients such as a mobile app need to call the backend.

**10. What is CRUD?**
Create, Read, Update, Delete: the four basic operations on stored data. In my project, patients and doctors support all four; appointments support create, read and status update.

**11. What is a foreign key?**
A column that points to the primary key of another table and enforces that the referenced row exists. `Appointment.patientId` references `Patient.id`, so you can't create an appointment for a patient that doesn't exist.

**12. How are patients and appointments related?**
One-to-many: one patient has many appointments, and each appointment belongs to exactly one patient. Doctors and appointments are also one-to-many. So patients and doctors have a many-to-many relationship through the Appointment table.

**13. What happens to appointments when a patient is deleted?**
The foreign key is defined with `onDelete: Cascade`, so PostgreSQL deletes that patient's appointments too. The confirmation dialog warns the user about it.

**14. What is a primary key, and what is a unique constraint?**
A primary key uniquely identifies each row (I use a `cuid` string `id`). A unique constraint prevents duplicates in other columns, such as patient email and `patientNumber`.

**15. How are the patient IDs like PAT-0012 generated?**
The database has an auto-incrementing integer column `patientNumber` (a PostgreSQL `SERIAL`). The UI formats it with `formatPatientId()`. Using a database sequence avoids race conditions you would get from "find the max and add one".

**16. How does form validation work?**
React Hook Form collects the input, and Zod checks it against a schema. It runs first in the browser for fast feedback and then again on the server, because browser validation can be bypassed.

**17. Why validate on both client and server?**
The client check gives a good user experience. The server check provides security: attackers can send requests directly without using my form, so the server must never trust input.

**18. How does the frontend communicate with the database?**
It doesn't, directly. The browser calls a Server Action, which runs on the server and uses Prisma to query PostgreSQL. The database credentials live only in server environment variables.

**19. What is an ORM and what are its trade-offs?**
An ORM maps database tables to objects in code. Benefits: type safety, less repetitive SQL, easy migrations. Trade-offs: another abstraction to learn, and complex queries may still need raw SQL.

**20. What is a migration?**
A versioned SQL file describing a change to the database structure. Migrations are committed to Git so every environment (my laptop, production) can reach the same schema with `prisma migrate deploy`.

**21. What is the difference between the pooled and direct Neon connection?**
Pooled goes through PgBouncer, which shares a limited number of real connections among many serverless instances, and is what the app uses. Direct connects straight to Postgres and is needed for migrations. They map to `DATABASE_URL` and `DIRECT_URL` in the Prisma schema.

**22. How did you deploy the application?**
I pushed the code to GitHub, imported the repository in Vercel, added environment variables, and deployed. The `vercel-build` script runs `prisma generate`, `prisma migrate deploy` and `next build`. Every push to `main` redeploys automatically.

**23. How do you keep secrets safe?**
Secrets are in environment variables, `.env` is in `.gitignore`, and `.env.example` documents the names with fake values. Variables without `NEXT_PUBLIC_` never reach the browser.

**24. How does authentication work?**
Auth.js with a credentials provider. The password is compared to a bcrypt hash stored in the database, and a signed JWT cookie keeps the session. Middleware redirects anonymous users to `/login`, and each Server Action also calls `requireAdmin()`.

**25. Why hash passwords with bcrypt instead of encrypting them?**
Hashing is one-way: even if the database leaks, the original passwords can't be reversed. bcrypt is deliberately slow and salted, which makes guessing attacks expensive.

**26. How do you prevent double booking?**
Before inserting, the server checks for a non-cancelled appointment with the same doctor and time. A limitation is that two requests at exactly the same moment could both pass. A stronger fix is a partial unique index in PostgreSQL (unique on doctor + time where status is not cancelled).

**27. How does the dashboard get its numbers?**
A Server Component calls `getDashboardData()`, which runs Prisma `count`, `findMany` and `groupBy` queries in parallel with `Promise.all`. Nothing is hardcoded, and the page is dynamic so it is always fresh.

**28. How is the search implemented?**
A GET form puts the search text in the URL (`?q=`). The server reads it and builds a Prisma `where` filter using `contains` with `mode: "insensitive"`. It also recognises IDs such as `PAT-0003`.

**29. How did you handle time zones for appointments?**
I store the hospital's wall-clock time as UTC and always display it as UTC, so the server and browsers agree. The trade-off: values aren't true instants. With multiple locations I'd store real UTC instants plus a timezone per hospital.

**30. What does `revalidatePath` do?**
Next.js caches rendered pages. After a mutation, `revalidatePath("/patients")` marks that cached page as stale so the next visit fetches fresh data.

**31. How is the UI responsive?**
Tailwind's responsive prefixes (`sm:`, `lg:`) change layouts by screen width. The sidebar becomes a slide-in drawer on mobile, tables scroll horizontally in their container, and card grids reduce to one column.

**32. What would you improve or add next?**
Pagination, a partial unique index for bookings, role-based permissions, audit logs, tests (Vitest and Playwright), image upload to cloud storage, and email reminders.

**33. What challenges did you face? (Use your own story, here are real examples to adapt.)**
(a) Understanding pooled vs direct Neon connections and why migrations failed with the pooled URL. (b) Dates showing different hours on the server and in the browser, solved by the wall-clock UTC approach. (c) Keeping client and server validation consistent, solved by sharing one Zod schema. (d) Deciding which components must be client components.

**34. What security and privacy limits does the project have?**
It is demo software for fictional data only: single admin role, no audit trail, no two-factor, no rate limiting, no application-level encryption. Real patient data would need legal compliance (HIPAA or GDPR), access controls and logging.

---

*Tip for the interview: open the app, register a patient live, then show the Server Action file and Prisma Studio to prove the row exists. Being able to trace one click all the way to the database is the strongest way to show you understand the architecture.*
