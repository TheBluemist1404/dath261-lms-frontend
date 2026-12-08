# Nodus — Frontend

[![CI](https://github.com/TheBluemist1404/dath261-lms-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/TheBluemist1404/dath261-lms-frontend/actions/workflows/ci.yml)

Frontend application for **Nodus**, the learner-oriented learning management system built for DATH 261.

The project combines conventional LMS workflows with a personal knowledge workspace so that learning material, student notes, contextual references, collaboration, assessments, and progress can live in one permission-aware learning environment.

## Product Direction

The core learning loop is:

> **Enroll → learn from official material → construct personal knowledge → collaborate → complete assessments → review progress**

The frontend serves three signed-in roles, plus guests who browse the catalog:

- **Students** — enroll, learn, take contextual notes, collaborate, take quizzes, and track progress.
- **Instructors** — publish course content, manage quizzes, review results, and follow student progress.
- **Administrators** — manage platform access, courses, moderation, and basic operational statistics.

## Live app

- **Web app:** https://dath261-lms-frontend.vercel.app (Vercel, deployed from `main`)
- **API:** the app calls `/api`, which Vercel rewrites to the NestJS backend on Render
  ([dath261-lms-backend](https://github.com/TheBluemist1404/dath261-lms-backend)). After a quiet spell the
  first request can take about 30 seconds while Render wakes up.

Demo accounts, all with the password `password123`:

| Role | Email | Try |
| --- | --- | --- |
| Student | `student@dath261.dev` | Dashboard, Algorithms course reader, Quiz 1, the "Algorithms study group" workspace |
| Student | `classmate@dath261.dev` | Open the same workspace page in a second browser to see live collaboration |
| Lecturer | `lecturer@dath261.dev` | Course content, quizzes, roster, releasing results |
| Admin | `admin@dath261.dev` | Platform stats, users, courses, reports |

The backend's `pnpm db:seed:dev` creates these accounts and the demo courses. The course media (a
2:30 lecture video and two PDFs) are files the team made for the demo; they are served from
[`public/demo/`](public/demo/).

## Features

- **Guests:** landing page, course catalog with search, public course page with its outline,
  register and sign in.
- **Students:** dashboard with continue learning, progress and upcoming deadlines; enroll and leave;
  My Courses (in progress and completed); course reader for text (Markdown), video, file and quiz blocks
  with completion and resume; quiz player with attempt history and released results; notification bell
  and page.
- **Workspaces:** student-owned workspaces with nested pages, a BlockNote editor with real-time
  collaboration and presence (Yjs + Hocuspocus), references to course blocks (videos at a timestamp)
  that open the course reader, page discussion with reporting, members and roles, search, archive and
  restore.
- **Lecturers:** create, edit, publish and unpublish courses; modules with text, file, video and quiz
  blocks; quiz authoring from the content page ("Add quiz" at the top level or inside a module) with
  question types, attempts, scoring, availability and deadlines; release results; student roster with
  per-student progress and marking an enrollment completed.
- **Admins:** platform statistics, user and course management with suspend and restore, report review
  with actions.

All pages are responsive, and the role-aware navigation only shows what each role can use. The backend
enforces every permission; frontend checks are only for the UI.

## Frontend Architecture

This repository contains the React web client. It communicates with the NestJS backend over REST and, for collaborative study features, an authenticated real-time channel.

```text
React + TanStack Router
        │
        ├── REST ──────────────> NestJS API
        │                         Auth / RBAC / LMS domains
        │
        └── WebSocket / Yjs ───> Collaboration service
                                  Shared documents / presence
```

The source tree follows a feature-first structure:

```text
src/
├── main.tsx
├── router.tsx
├── router-context.ts
├── routeTree.gen.ts
│
├── routes/                 # route params, guards, loaders, redirects, layouts
├── features/               # feature-owned UI, hooks, API, queries, and types
├── components/
│   └── ui/                 # reusable domain-agnostic UI
├── lib/
│   ├── http/               # Axios infrastructure
│   └── query/              # TanStack Query infrastructure
└── test/
    ├── setup.ts
    ├── render.tsx
    └── mocks/              # MSW handlers/server
```

Keep route files thin. Business behavior belongs to the corresponding feature rather than accumulating inside `routes/`.

## Technology

### Foundation

- React 19
- TypeScript
- Vite 8
- TanStack Router
- TanStack Query
- Axios
- Tailwind CSS 4
- Biome
- Vitest + React Testing Library
- MSW
- Husky + lint-staged + commitlint
- pnpm
- GitHub Actions

### Editor and collaboration

- **BlockNote** for the workspace page editor.
- **Yjs** with **Hocuspocus** for collaborative documents and presence on shared pages.
- **Playwright** for browser tests of flows jsdom cannot drive, such as the real editor.

The visual style is a neubrutalist design system (Space Grotesk for the interface, Inter for long reading, thick outlines
and hard shadows) defined as Tailwind tokens in `src/styles.css`, with shared components in
`src/components/ui/`.

## Getting Started

### Requirements

- Node.js **22.12+**
- pnpm **12** (the repository pins the expected version through `packageManager`)

Enable Corepack if pnpm is not already available:

```bash
corepack enable
```

Install dependencies:

```bash
pnpm install
```

Create your local environment file:

```bash
cp .env.example .env
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Start the development server:

```bash
pnpm dev
```

The application runs at **http://localhost:3000** by default. Run the backend on
`http://localhost:3001` with a seeded database (see its README), or set `VITE_API_MOCKING=true` to click through
the screens that have MSW mocks without a backend.

### Environment Variables

```env
VITE_API_BASE_URL=/api
# Development only: where the Vite dev server forwards /api requests.
VITE_API_PROXY_TARGET=http://localhost:3001
# Development only: "true" serves the API from MSW mocks in the browser.
VITE_API_MOCKING=false
# Optional: collaboration WebSocket URL. Defaults to <VITE_API_BASE_URL>/collab on this host.
# VITE_COLLAB_URL=wss://<backend>/api/collab
```

On Vercel, set `VITE_COLLAB_URL=wss://dath261-lms-backend.onrender.com/api/collab`, because the `/api`
rewrite does not carry WebSockets.

Do not commit secrets or local `.env` files.

## Useful Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the Vite development server |
| `pnpm build` | Create a production build |
| `pnpm preview` | Preview the production build |
| `pnpm typecheck` | Run TypeScript without emitting files |
| `pnpm test` | Run Vitest once |
| `pnpm test:watch` | Run Vitest in watch mode |
| `pnpm test:e2e` | Run the Playwright browser tests in `e2e/` against the dev server with mocked API (run `pnpm exec playwright install chromium` once) |
| `pnpm test:e2e:real` | Run the browser tests in `e2e/real/` against a running backend (see below) |
| `pnpm lint` | Lint with Biome |
| `pnpm format` | Format with Biome |
| `pnpm check` | Check formatting, lint rules, and imports |
| `pnpm check:fix` | Apply Biome fixes |
| `pnpm run ci` | Run the full local CI-equivalent quality gate |

## Testing and Quality Gates

Tests should normally live beside the source they verify.

- **Vitest + React Testing Library** — utilities, hooks, components, and feature/integration behavior.
- **MSW** — API-facing tests at the HTTP boundary instead of mocking Axios internals.
- **Playwright** — browser tests in `e2e/` for flows jsdom cannot drive, such as the page editor. They start the dev server with the API mocked, so no backend is needed.
- **Playwright against the backend** — `e2e/real/` holds the project's end-to-end flows (E2E-02, real-time collaboration) with nothing mocked. Start the backend on `http://localhost:3001` with a database seeded by its `pnpm db:seed:dev`, then run `pnpm test:e2e:real`; set `VITE_API_PROXY_TARGET` for another backend URL. Every run creates its own workspace, so it can be repeated on the same database.

Every pull request is checked by GitHub Actions with a frozen pnpm install, Biome, TypeScript, Vitest, a production Vite build, the Playwright browser tests, and the `e2e/real/` tests against the backend's `main` branch on a fresh seeded database.

Local Git hooks provide earlier feedback:

- `pre-commit` runs Biome on staged files and performs a full typecheck.
- `commit-msg` enforces Conventional Commits.

## Contributing

Coursework contributions must remain individually traceable. Non-trivial work should start from a GitHub issue and land through a focused pull request with relevant tests/evidence.

See [CONTRIBUTING.md](CONTRIBUTING.md) for branch naming, commit conventions, testing expectations, and the review workflow.

A typical contribution looks like:

```text
Issue #42
   ↓
feat/42-course-enrollment
   ↓
meaningful conventional commits
   ↓
Pull Request (Closes #42)
   ↓
CI + review
   ↓
main
```

## Project Principles

- Personal notes remain student-owned.
- Course resources remain instructor/platform-owned and access-controlled.
- Referencing course content never duplicates or transfers ownership of the canonical resource.
- Authorization must be enforced by the backend on protected resources and real-time connections; frontend checks are UX, not security boundaries.
- Prefer small, reviewable vertical changes over large late integrations.
