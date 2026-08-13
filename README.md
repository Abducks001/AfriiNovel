# AfriiNovel

AfriiNovel is a modern online novel publishing and reading platform scaffolded with Next.js App Router, TypeScript, Tailwind CSS, Prisma, and Supabase.

## Foundation created

This project foundation includes:

- Root layout and theme provider using `next-themes`
- Responsive global styling with Tailwind CSS
- Premium landing page design and modern navigation
- Role-aware dashboard layout system for `ADMIN`, `PUBLISHER`, and `READER`
- Authentication route structure under `/auth`
- API route placeholders with Zod validation under `/api`
- Reusable UI components for buttons, cards, and theme toggle
- Supabase client and server setup for real backend integration
- Prisma schema for `User`, `Novel`, `Chapter`, and `Session`
- Error, loading, and not-found page states
- Environment variable template in `.env.example`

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
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).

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
