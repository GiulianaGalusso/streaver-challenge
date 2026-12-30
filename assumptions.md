# Assumptions and technical decisions

## Project setup

- The project uses Next.js with the App Router and TypeScript in strict mode.
- Application code lives in `src/`. The `@/*` alias resolves to `src/*`.
- Tailwind CSS handles styling, and ESLint checks code quality.
- The project uses npm and tracks `package-lock.json` for reproducible installs.

The challenge runs locally with sample data. There is no authentication or
authorization. Anyone who can reach the API can read and delete posts.

## Database setup

- SQLite keeps local setup simple because it requires no separate database server.
- We pinned the Prisma CLI, client, and SQLite adapter to 7.10.1 because
  SQLite support in Prisma 8 was still in Early Access when we chose the ORM.
- The challenge explicitly requires including the root `.env` in the repository.
  It must contain only the relative SQLite URL (`file:./dev.db`). Never add
  credentials or secrets to this tracked file. Other environment files and
  local SQLite database files are excluded from Git.

## Dependency security

At the final review, both `npm audit` and `npm audit --omit=dev` reported
four high-severity package findings from two advisories. Prisma and
`@prisma/config` inherit the findings from their pinned dependencies.
The Prisma CLI remains in the production tree through the client peer dependency.

- [CVE-2026-121707](https://github.com/advisories/GHSA-7589-6fvf-x4pw)
  affects `effect@3.20.0` (fixed in 3.22.1). We found no path from user input
  to the affected template literal regular expressions.
- [CVE-2026-139877](https://github.com/advisories/GHSA-f763-mv98-7rv9)
  affects `mysql2@3.24.4` (fixed in 3.25.0). The app only uses SQLite.

Prisma 7.10.1 was the latest stable 7.x release at review time. We accept
the residual risk for this local challenge instead of forcing transitive
versions or introducing an untested major upgrade. Reassess when upgrading
Prisma or changing database or input handling.

## Data modeling

- Each post has exactly one author. A user may have zero or more posts.
- The seed supplies the original JSONPlaceholder IDs as integer primary
  keys for both users and posts, preserving the original author references.
- We store only the user's ID, name, and username. The application does
  not need email, phone, website, address, or company details.
- Usernames must be unique. Display names may repeat.
- Posts retain all four JSONPlaceholder fields. An index on `Post.userId`
  supports filtering posts by author.
- Deleting a post permanently removes it without affecting its author.
  The challenge does not require recovery or historical tracking.
- `onDelete: Restrict` prevents deleting users who still have posts.
  `onUpdate: Cascade` keeps author references in sync if a user ID changes.

## Database seeding

- Run the seed manually from the project root with `npx prisma db seed`
  after applying migrations and running `npx prisma generate`. Starting the
  application never triggers the seed.
- The seed validates both JSONPlaceholder responses before writing. It
  imports users first, then posts, in a single transaction.
- Each run creates or updates records by their original IDs. Rerunning the
  seed restores previously deleted posts still present in JSONPlaceholder
  and overwrites local edits to imported fields. Records with IDs absent
  from the source are left untouched.

## Posts and authors

- Posts are sorted by ascending ID. The API accepts one optional `userId`
  written as a positive decimal integer without leading zeros, within Prisma's
  signed 32-bit range. Invalid or repeated values return HTTP 400.
- A valid filter with no matches returns HTTP 200 and an empty array.
  The selector includes all users, even those without posts.
- The current dataset fits on one page. Filtering happens in SQLite.

## Network resilience and deletion feedback

- GET responses must contain arrays of valid users or posts with matching
  author IDs. A malformed row rejects the entire response before cache updates.
- Posts are fresh for one minute per author filter. The author list is fresh
  for ten minutes. Inactive entries stay in memory for up to 30 minutes.
  Reloading clears the cache. There is no persistent storage or offline queue.
- Browser connectivity events pause reads and disable deletion. Being online
  does not guarantee that the API is reachable. Active queries refresh on
  reconnect, and stale queries refresh when the tab regains focus.
- Each GET has a 10-second timeout and up to two retries for network errors,
  timeouts and HTTP 408, 429, 500, 502, 503 or 504. Delays start at one and
  two seconds. A longer Retry-After delay is capped at five seconds.
- The dialog blocks filter changes and duplicate submissions while deleting.
  DELETE has a 15-second timeout and is never queued or retried automatically.
  Only a 204 response removes a post directly from all cached lists.
- After a lost response, HTTP 5xx or 404, a GET reconciles the list. This relies
  on the API returning complete, unpaginated results for each filter. A failed
  refresh keeps the last successful data visible until another read succeeds.

## End-to-end testing

- Cypress uses the same version of `better-sqlite3` as the Prisma adapter. It is a direct development dependency because the reset task imports it.
- Each run uses an isolated SQLite file and each test restores three authors and five posts in one transaction. This avoids relying on JSONPlaceholder or the contents of the development database.
- Listing and deletion use the production Next.js routes. Cypress intercepts selected requests to reproduce failures. Browser connectivity events simulate offline transitions while the test runner remains connected.
- To model a lost DELETE response, the test lets the real API commit the deletion and rejects the browser fetch promise after HTTP 204. This checks reconciliation without depending on transport timing.
- Cypress 16.7.0 is approved to download its matching binary during installation. Test retries remain disabled so application retry behavior stays observable.
