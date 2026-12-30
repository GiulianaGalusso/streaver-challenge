# Streaver Technical Challenge

This Next.js application uses TypeScript, Tailwind CSS, and Prisma ORM 7
with a local SQLite database for users and posts.

This application is intended for local evaluation with sample data. It has no
authentication or permission checks. Anyone with access to the API can delete
posts. Keep the server on a trusted network.

## Prerequisites

- Git, Node.js 24 and npm (tested with Node.js 24.22.1 and npm 11.19.1)
- Internet access to install dependencies and fetch the seed data

## Local setup

Clone the repository and install the locked dependencies, including development tools.

```bash
git clone https://github.com/GiulianaGalusso/streaver-challenge.git
cd streaver-challenge
npm ci
```

Run all commands from the project root. The tracked `.env` contains only
`DATABASE_URL="file:./dev.db"` as required by the challenge. Never add secrets
to this file. No separate database server is required.

Apply the committed migrations to create `dev.db`, generate Prisma Client,
and load the sample data, in that order.

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

The seed fetches [users](https://jsonplaceholder.typicode.com/users) and
[posts](https://jsonplaceholder.typicode.com/posts) from JSONPlaceholder.
A fresh database should contain 10 users and 100 posts.

Start the development server and open [localhost:3000](http://localhost:3000).

```bash
npm run dev
```

## Rerunning the seed

The seed runs only when you invoke `npx prisma db seed`. It validates both
responses and writes users and posts in one transaction. It uses the original
IDs to create or update records, so repeating the same import adds no duplicates.

**A manual seed restores deleted posts that still exist in JSONPlaceholder**
and overwrites local edits to imported fields. Records absent from the source
are left untouched. Restarting the application does not restore deleted posts.

## Checks and production build

```bash
npm run lint
npm run typecheck
npm run build
```

The type check generates Next.js route types before running TypeScript.
After a successful build, run `npm run start` to serve it locally.

## Troubleshooting

If Prisma reports `Schema engine error` while creating SQLite with
`RUST_LOG` set to `warn` or `error`, retry the migration with `info`.
Then continue with `npx prisma generate`. See [Prisma issue #29355](https://github.com/prisma/orm/issues/29355).

### macOS and Linux

```bash
RUST_LOG=info npx prisma migrate deploy
```

### Windows PowerShell

```powershell
$previousLog = $env:RUST_LOG
try {
    $env:RUST_LOG = "info"
    npx prisma migrate deploy
} finally {
    $env:RUST_LOG = $previousLog
}
```

See [assumptions.md](./assumptions.md) for assumptions and technical decisions.

## Browsing posts

The root URL redirects to [Posts](http://localhost:3000/posts). Select an
author to filter the list or **All authors** to reset it. The count reflects
the current results. Use **Try again** if either request fails.

The interface uses Tailwind CSS, Lucide icons and local shadcn/ui components
in `src/components/ui`. It uses system fonts and initials for avatars, so
rendering the list requires no external font or image requests.

- `GET /api/posts` returns posts ordered by ID with their authors.
- `GET /api/posts?userId=3` filters by a single positive user ID. Invalid
  values return HTTP 400. A valid ID with no posts returns an empty list.
- `GET /api/users` lists authors alphabetically for the selector.

## Deleting a post

Use the trash button on a post, review its title and author, then choose
**Delete post**. **Cancel** or Escape closes the dialog before submission.
The list and count update after confirmation from the server, keeping the
current author filter. If the request fails, retry or refresh as prompted.

`DELETE /api/posts/{id}` returns 204 on success, 400 for an invalid ID,
404 for a missing post, and 500 for an internal error. Deleting a post
leaves its author intact. Running the seed manually can restore sample posts.

## Unstable connections

Next.js Route Handlers query SQLite through Prisma on the server. The browser
validates each list and its rows before updating the cache. Invalid responses
follow the same error handling as failed requests.

TanStack Query keeps posts by author filter and the author list in memory.
Switching back to a previously loaded filter can show cached results immediately.
If a refresh fails, the last successful results remain visible with a warning.

When the browser reports a lost connection, the page shows an offline notice
and disables deletion. Uncached filters wait for connectivity. Active lists
refresh automatically on reconnect. Reloading the page clears the cache.

Reads time out after 10 seconds per attempt and retry transient failures up to
twice. A deletion times out after 15 seconds. The app never queues or retries
a DELETE automatically. After a lost response, HTTP 5xx or 404, the app
checks the list again when online. Use **Refresh posts** to check the current state
without sending another DELETE.

## End-to-end tests

From a fresh clone with Node.js 24, run the following commands from the project root.

```bash
npm ci
npx prisma generate
npm run test:e2e
```

For interactive testing, run `npm run test:e2e:open` and select a browser and spec.
Close Cypress to stop the test server. Both commands build the production app,
apply migrations to a new temporary SQLite database and start a local server on
an available port. No development server, manual seed or changes to `.env` are needed.
Use these scripts instead of launching Cypress directly.

- `posts.cy.ts` covers listing, author filters and empty results.
- `delete-post.cy.ts` covers cancellation, persistence, focus, offline filter changes and server errors.
- `network.cy.ts` covers retries, cached data, malformed responses, offline controls and recovery.

Headless runs use Electron. Failure screenshots are saved in `cypress/screenshots/`.
Run `npm run typecheck` to check both the app and the Cypress project.
