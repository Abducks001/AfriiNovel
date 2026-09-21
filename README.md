# AfriiNovel

AfriiNovel is a modern online novel publishing and reading platform built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, and Supabase.

It includes a complete **review & rating system**: 1–5 star ratings, written reviews, edit/delete-own, admin moderation (hide/remove/restore), rating distribution visualization, Zod validation, and anti-spam rate limiting.

## Deployment (Render)

This project runs a server-side Next.js backend (API routes + Prisma/PostgreSQL), so it **cannot be hosted on GitHub Pages**. The recommended host is **Render**, which provisions a managed PostgreSQL database and the Node web service in one click.

### One-click deploy

Click the button below (after this repo is pushed to GitHub):

Render reads `render.yaml` in the repo root, which will:

1. Create a free managed PostgreSQL database (`afriinovel-db`).
2. Create a free Next.js web service (`afriinovel-web`).
3. Run `npm ci && npx prisma generate && npm run build`, then synchronize the database with `npx prisma db push` immediately before the service starts.
4. Start with `npm run start`.

### After deploy

1. In the Render dashboard open the **web service → Environment** tab and set the Supabase variables used for storage/uploads:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - (Optional) `CURRENT_USER_ID` / `CURRENT_USER_EMAIL` for a hard-coded dev auth override.
2. Open the service URL to view the app. The database schema is pushed automatically by the build command.

### Manual Render setup (alternative)

1. Create a **PostgreSQL** service on Render.
2. Create a **Web Service** from the GitHub repo:
   - Build command: `npm ci && npx prisma generate && npm run build`
   - Pre-deploy command: `npx prisma db push`
   - Start command: `npm run start`
   - Add `DATABASE_URL` from the database service plus the Supabase vars above.

## Development setup

1. Copy `.env.example` to `.env`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma client:
   ```bash
   npx prisma generate
   ```
4. Apply database schema:
   ```bash
   npx prisma db push
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000).

## Project architecture

- `app/layout.tsx` — root layout and global providers
- `app/page.tsx` — marketing landing page
- `app/auth` — authentication flow and sign-in/sign-up routes
- `app/dashboard` — layout and role-specific dashboard home pages
- `app/api` — server API route structure with validation
- `components` — reusable UI and layout components
- `lib` — Prisma and Supabase backend initialization and typed database services
- `prisma/schema.prisma` — relational PostgreSQL data model
- `prisma/seed.ts` — development seed data for users, publisher, novels, chapters, and interactions

## Database schema overview

The Prisma schema now includes the following entities:

- `User` with strict role assignment: `ADMIN`, `PUBLISHER`, `READER`
- `PublisherProfile` linked to publisher users
- `Novel`, `Chapter`, `Category`, `Tag`, and pivot tables `NovelCategory` / `NovelTag`
- `Bookmark`, `ReadingHistory`, `Review`, `Rating`, `Notification`, `Report`, `Follow`, `PublisherApplication`
- Future-ready `Subscription`, `Payment`, and `Purchase` entities

Relationships and constraints:

- `Novel` belongs to a `User` author and a `PublisherProfile`
- `Chapter` belongs to `Novel`
- Many-to-many between `Novel` and `Category` / `Tag`
- Unique constraints for slugs, bookmarks, reading history, user ratings, and chapter numbering
- Indexed status and published timestamps for efficient query filtering

## Supabase & Row Level Security guidance

This project is designed for Supabase PostgreSQL with RLS.

- Never trust role or user identifiers from the client.
- Enforce authorization on the server using validated session context.
- Publishers may only modify novels and chapters they own.
- Readers may only consume published novels and published chapters.
- Admins have full management access.

Recommended Supabase RLS policies:

- `novels`: allow `SELECT` only for `status = 'PUBLISHED'` unless the request user is the author or admin.
- `chapters`: allow `SELECT` only for `status = 'PUBLISHED'` unless the request user is the novel author or admin.
- `bookmarks`, `reading_history`, `reviews`, `ratings`, `payments`, and `subscriptions`: restrict access to the owning user.
- `publisher_profiles` and `publisher_applications`: restrict access to the related publisher or admin.

## Migration & seeding

1. Copy `.env.example` to `.env` and configure `DATABASE_URL`.
2. Generate Prisma client:
   ```bash
   npm run db:generate
   ```
3. Create or apply database migrations:
   ```bash
   npm run db:migrate
   ```
4. Seed the database for development:
   ```bash
   npm run db:seed
   ```

## Next implementation steps

1. Add Supabase authentication, sign-in, and sign-up flows.
2. Implement secure server-side database operations with Prisma.
3. Create publisher novel/chapter management and storage upload workflows.
4. Build reader discovery, browsing, and reading experiences.
5. Develop admin user management, approval, and moderation panels.
6. Add hooks for real-time data, search, and filtering.
7. Polish accessibility, responsive states, and animation transitions.
