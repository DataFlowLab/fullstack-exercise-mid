# Task list

A small task-list app: Next.js (App Router) + TypeScript, Supabase (Postgres + Auth) running locally in Docker, Vitest.

## Requirements

- Node.js 20 or newer, npm
- Docker (running) for the local Supabase stack

## How to run

```bash
npm install
cp .env.example .env.local
npm run db:up      # starts Supabase locally (first run pulls Docker images)
npm run db:reset   # applies migrations and loads seed data
npm run build
npm start          # http://localhost:3000
```

For development use `npm run dev` instead of `build` + `start`.

`npm run db:up` prints the local API URL and anon key. They match the values in `.env.example`; if yours differ, update `.env.local`.

Supabase Studio runs at http://127.0.0.1:55223. Stop the stack with `npm run db:stop`.

### Seed users

| Email | Password | Tasks |
|---|---|---|
| `alice@test.local` | `Password123!` | 3 (one of them soft-deleted) |
| `bob@test.local` | `Password123!` | 2 |

## How to run the tests

```bash
npm test
```

## Scripts

| Script | What it does |
|---|---|
| `npm run db:up` | `supabase start` |
| `npm run db:reset` | `supabase db reset` (migrations + `supabase/seed.sql`) |
| `npm test` | Vitest, once |
| `npm run build` | Production build |
| `npm start` | Serves the build on port 3000 (`PORT` overrides) |

## API

All routes return JSON and use the Supabase session cookie set by sign-in.

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/api/auth/sign-in` | `{email, password}` | `200 {user}` and session cookie, or `401` |
| `POST` | `/api/auth/sign-out` | | `200` |
| `GET` | `/api/tasks?q=&status=&priority=` | | `{tasks: Task[]}` |
| `POST` | `/api/tasks` | `{title, notes?, due_date?, priority, status?}` | `201 {task}` or `400 {errors}` |
| `PATCH` | `/api/tasks/:id` | any task fields | `200 {task}`, or `404` if the task doesn't exist or isn't yours |
| `DELETE` | `/api/tasks/:id` | | `204` (soft delete), or `404` |
| `GET` | `/api/tasks/export` | | JSON download of your tasks |
| `POST` | `/api/import` | multipart, field `file` | `{imported, rejected: [{row, reason, raw}], rejectedCsvUrl}` |
| `GET` | `/api/import/:id/rejected.csv` | | CSV of the rejected rows |

Without a session, API routes return `401`.

`status` is one of `todo`, `in_progress`, `done`. `priority` is 1–5. `due_date` is `YYYY-MM-DD` or null.

CSV import is only started: it reads the file and inserts the rows. Validation, duplicate handling, the rejected-rows report and its download are not done yet. `sample-tasks.csv` is a small example file.

## Database

Migrations are in `supabase/migrations/`, seed data in `supabase/seed.sql`.

- `public.tasks(id, user_id, title, notes, due_date, priority, status, deleted_at, created_at, updated_at)`. `user_id` defaults to `auth.uid()`. Deleting a task sets `deleted_at`.
- `public.import_batches(id, user_id, created_at, imported_count, rejected)`: one row per CSV import.

## Project layout

```
app/                 pages and API route handlers
components/          client components
lib/                 validation, CSV, data access, Supabase clients
supabase/            config, migrations, seed
tests/               Vitest tests
```
