<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project guidelines

This repository contains a technical challenge for Streaver.

## Development workflow

- Work incrementally and stay within the current challenge step.
- Before implementing a step, explain its purpose, the proposed approach,
  and which files will be created, modified, or removed.
- Wait for explicit approval before making significant changes.
- Explain technical decisions and trade-offs so the developer can defend
  them in an interview.
- Communicate in Spanish. Use English for code, comments, and repository
  documentation.

## Code quality and dependencies

- Follow existing conventions and keep solutions simple and maintainable.
- Use strict TypeScript and avoid `any` unless justified.
- Avoid premature abstractions and unrelated refactoring.
- Explain why a new dependency is needed and get approval before installing it.
- Use documentation that matches the installed versions.

## Documentation and validation

- Record relevant assumptions and decisions in `assumptions.md` as they arise.
- Keep setup and execution instructions in `README.md` accurate.
- Run ESLint and TypeScript checks after relevant code changes.
- Verify the current step's requirements and report results and remaining issues.

## Git

- Never commit or push without explicit authorization.
- Preserve unrelated changes made by the developer.
- Follow GitHub Flow starting with Step 2.
- Keep the `main` branch stable.
- Develop each feature in a dedicated branch.
- Use descriptive branch names with prefixes such as `feat/`, `fix/`, `docs/`, or `chore/`.
- Verify the current branch before implementing changes.
- Integrate changes into `main` through Pull Requests.
- Follow Conventional Commits.
- Never create branches, commit, push, or merge without explicit authorization.
