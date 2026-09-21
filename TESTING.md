# NovelHub Testing Strategy

This project uses three test layers:

- **Unit tests**: deterministic validation and business-rule tests in `test/unit`.
- **API tests**: route-handler tests with mocked database/auth dependencies in `test/api`.
- **Integration tests**: real PostgreSQL CRUD and ownership tests in `test/integration`.
- **End-to-end tests**: Playwright browser tests in `test/e2e`.

## Commands

```powershell
npm test
npm run test:unit
npm run test:api
npm run test:integration
npm run test:e2e
npm run test:coverage
npm run test:ci
```

Install browser binaries once before E2E tests:

```powershell
npx playwright install chromium
```

`npm test`, unit tests, and API tests do not require a database. Integration tests are skipped unless `TEST_DATABASE_URL` is set.

## Environment

Create a dedicated test database. Never point tests at production:

```text
TEST_DATABASE_URL=postgresql://user:password@localhost:5432/afriinovel_test
E2E_BASE_URL=http://localhost:3000
E2E_READER_EMAIL=reader-test@example.com
E2E_READER_PASSWORD=...
E2E_PUBLISHER_EMAIL=publisher-test@example.com
E2E_PUBLISHER_PASSWORD=...
```

Apply the Prisma schema to the isolated database before integration tests:

```powershell
$env:DATABASE_URL=$env:TEST_DATABASE_URL
npx prisma db push
```

Seed the test database only with non-production fixtures and valid bcrypt password hashes. The E2E credentials must belong to separate reader and publisher fixtures.

## Coverage Matrix

| Area                | Unit                   | API                                 | Integration                         | E2E                       |
| ------------------- | ---------------------- | ----------------------------------- | ----------------------------------- | ------------------------- |
| Authentication      | Schema/session rules   | Sign-in failure/rate-limit path     | User records                        | Sign-in flow              |
| Authorization       | Ownership rules        | Admin, reader, publisher boundaries | Publisher ownership                 | Protected page access     |
| Database operations | Query input rules      | Mocked persistence calls            | Novel/chapter CRUD                  | Visible workflows         |
| Novel creation      | Novel schema           | Publisher-only endpoint             | Novel ownership                     | Publisher flow            |
| Chapter creation    | Chapter schema         | Published/unpublished validation    | Chapter relation                    | Reader access             |
| Publisher ownership | Ownership assertions   | Cross-owner denial                  | Author IDs                          | Publisher boundaries      |
| Bookmarks           | Payload validation     | Authenticated toggle                | Bookmark uniqueness                 | Reader flow               |
| Reviews             | Anti-spam/schema rules | Create/update/delete authorization  | Review persistence                  | Reader flow               |
| Ratings             | Range validation       | Authenticated update/delete         | Rating uniqueness                   | Reader flow               |
| Reading history     | Progress bounds        | Novel/chapter ownership             | History persistence                 | Reader reading flow       |
| Search              | Query validation       | Query pagination contract           | Query results                       | Public search             |
| Admin actions       | Role validation        | Admin-only route tests              | State changes                       | Reader/publisher denial   |
| File uploads        | File constraints       | Auth/ownership rejection            | Storage integration when configured | Upload UI when configured |

## Authorization Scenarios

The suite explicitly covers:

- Reader attempting admin access.
- Publisher attempting admin access.
- Unauthenticated protected actions.
- Publisher ownership mismatch for novels and chapters.
- Reader attempting unpublished chapter access.
- Cross-novel reading-progress chapter IDs.
- Invalid roles, statuses, ratings, reviews, and upload payloads.

Authorization must remain enforced in route handlers and database service functions. UI visibility is not considered a security control.

## CI Guidance

CI should run:

1. `npm ci`
2. `npx prisma generate`
3. `npm run lint`
4. `npm test -- --coverage`
5. Integration tests with an isolated PostgreSQL service and `TEST_DATABASE_URL`.
6. `npx playwright install --with-deps chromium`.
7. `npm run test:e2e`.
8. `npm run build`.

Do not run tests against production data. Keep test credentials, database URLs, and session secrets in CI secrets rather than committed files.
