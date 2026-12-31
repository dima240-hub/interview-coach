# CLAUDE.md

This file gives Claude context for working in this repository.

## Project overview

**AI Interview Coach** helps candidates prepare for technical job interviews. The user pastes or uploads their CV, and the app:

1. Generates tailored interview questions (technical, behavioral, experience-based).
2. Runs a mock interview as a chat.
3. Returns structured feedback: a score, strengths, weak points and a model answer for each question, plus an overall score and a summary.
4. Stores session history and shows progress over time.
5. On mobile, turns mistakes into flashcards for practice on the go.

This is a **portfolio project**. Code quality, readability and clear architecture matter more than feature count.

## Working with me

I am a frontend developer refreshing my skills for interviews. When helping:

- Work in **small steps**. Do one thing, then stop and let me review.
- **Explain the why** behind decisions, especially Next.js concepts (Server vs Client Components, route handlers, Server Actions, caching).
- Do not generate large amounts of code at once unless I ask for it.
- Prefer simple, idiomatic solutions over clever ones.
- Ask before adding new dependencies.

## Tech stack

| Area | Technology |
|---|---|
| Monorepo | pnpm workspaces |
| Web | Next.js (App Router), React, TypeScript |
| Mobile | React Native with Expo, Expo Router (later phase) |
| Styling | Tailwind CSS (web), NativeWind (mobile) |
| Backend | Next.js route handlers + Server Actions (Node.js) |
| AI | Claude via Vercel AI SDK (`ai`) and Vercel AI Gateway (ADR 0002) |
| Validation | Zod (shared between client, server and mobile) |
| Database | PostgreSQL + Prisma |
| Auth | Auth.js |
| Linting + formatting | Biome |
| Testing | Vitest (unit), Playwright (e2e) |
| CI | GitHub Actions |
| Deployment | **Not decided yet.** Focus on frontend and backend running locally first. |

## Repository structure

```
interview-coach/
├── .dev/docker/app/         # Dockerfile for the app (dev stage)
├── apps/
│   ├── web/                 # Next.js app: UI + API
│   │   ├── src/app/         # routes, layouts, route handlers (app/api/*)
│   │   ├── src/components/  # UI components, one folder each
│   │   ├── src/hooks/       # reusable React hooks
│   │   ├── src/lib/         # integrations only: ai.ts, db.ts, auth.ts
│   │   ├── src/services/    # feature use cases that call lib/ (e.g. the Interview Question generator)
│   │   ├── src/prompts/     # typed prompt functions (move to packages/shared in step 8)
│   │   ├── src/schemas/     # Zod schemas + inferred types (move to packages/shared in step 8)
│   │   ├── src/types/       # shared TS types, no runtime code
│   │   ├── src/constants/   # shared fixed values
│   │   ├── src/utils/       # small pure helpers, no external services
│   │   ├── src/test/        # helpers and fixtures shared by unit tests
│   │   ├── e2e/             # Playwright specs (*.spec.ts), one per user flow + axe checks; support/ fakes the AI gateway
│   │   └── prisma/          # schema.prisma, migrations
│   └── mobile/              # Expo app (later phase)
├── packages/
│   └── shared/              # Zod schemas, TS types, constants, prompts
├── docker-compose.yaml      # local dev: `docker compose up`
├── pnpm-workspace.yaml
└── README.md
```

## Commands

```bash
pnpm install                          # install all workspace dependencies
pnpm --filter web dev                 # run the web app at http://localhost:3101
pnpm --filter web build               # production build
pnpm --filter web lint                # lint + format check (biome ci), changes nothing
pnpm --filter web format              # fix formatting and safe lint issues
pnpm --filter web sort:classes        # sort Tailwind classes (unsafe fix: review the diff)
pnpm --filter web exec next typegen   # generate route types (needed by tsc on a fresh checkout)
pnpm --filter web exec tsc --noEmit   # type check
pnpm --filter web test                # unit tests (Vitest)
pnpm --filter web test:coverage       # unit tests + lcov coverage report in apps/web/coverage/
pnpm --filter web test:e2e            # e2e + axe checks (Playwright) on a production build, port 3102
```

`test:e2e` needs Chromium once: `pnpm --filter web exec playwright install chromium`.

CI (`.github/workflows/ci.yml`) runs lint, type check, tests and build on every push to `main` and every PR, then the e2e job, builds the production image, and runs a SonarQube Cloud analysis (config in `sonar-project.properties`, token in the `SONAR_TOKEN` secret; skipped for Dependabot). Node's version comes from the root `.nvmrc`.

### With Docker

The commands above need Node (major from `.nvmrc`) and pnpm (version from `packageManager`, via Corepack) on the host. With only Docker installed:

```bash
docker compose up --build                        # install deps and run the dev server at http://localhost:3101
docker compose exec app pnpm --filter web test   # run any command above inside the container
docker compose down -v                           # stop, and drop the node_modules volumes
```

The image is `.dev/docker/app/Dockerfile` (stage `dev`). The repo is bind-mounted at `/srv/app`, so edits on the host hot-reload; `node_modules` lives in named volumes, so the container's Linux install never clashes with the host's. The container runs as the non-root `node` user. Node's major in the Dockerfile (`NODE_IMAGE`) and `.nvmrc` must change together.

The same Dockerfile has a production stage `runtime`: Next.js's standalone output (`output: "standalone"`) on port 3000, as the `node` user, with no source or `.env` files. Secrets are passed at run time. It is not pushed to any registry yet.

The root `Makefile` wraps these: its targets run inside the container. `make` lists them all. The pnpm targets (`install`, `lint`, `format`, `check-types`, `test`, `build`, `check`) need the container running: start it with `make init` or `make docker-up`.

```bash
make init          # fresh clone: build the image, install deps, start the dev server
make start         # dev server in the foreground, with logs
make install       # pnpm install in the running container
make attach        # shell in the container
make lint          # same as pnpm --filter web lint
make format        # same as pnpm --filter web format
make check-types   # next typegen + tsc --noEmit
make test          # same as pnpm --filter web test
make build         # same as pnpm --filter web build
make check         # lint, check-types, test (what CI runs, minus build)
make docker-build  # docker compose build
make docker-up     # docker compose up -d
make docker-down   # docker compose down (keeps the node_modules volumes)
make docker-stop   # docker compose stop
make docker-config # docker compose config
make image         # build the production image (runtime stage), runs on the host
make image-run     # run it at http://localhost:3000 (IMAGE_PORT=3999 for another host port)
```

CI runs pnpm directly, not `make`: building the image on every run would be slower.

## Code conventions

- **TypeScript strict mode.** No `any`. Infer types from Zod schemas with `z.infer`.
- **Server Components by default.** Add `"use client"` only when a component needs state, effects or event handlers. Keep client components small and push them down the tree.
- **Validate every input on the server** with Zod, even if the client already validated it.
- **File names:** `kebab-case.tsx`. **Component names:** `PascalCase`.
- **Components:** one component per file, each in its own folder `src/components/<name>/`:
  - `<name>.tsx`: the component.
  - `<name>.model.ts`: its props type, plus its constants and helpers. A helper other components need (e.g. `fieldErrorProps`) is part of the component's API: export it from `index.ts`.
  - `index.ts`: re-exports the component, so imports read `@/components/<name>`.
  - The component's form action and its test sit in the same folder: `<name>-action.ts`, `<name>-action.test.ts`.
  - A component used by several features takes generic props, so it imports nothing from a feature.
- **Hooks:** one per file, `src/hooks/use-<name>.ts`.
- **Module folders:** each module in `src/utils/`, `src/lib/` and `src/services/` has its own folder `<kind>/<name>/`: `<name>.ts`, its `<name>.test.ts`, and an `index.ts` that re-exports it, so imports read `@/<kind>/<name>`. `src/hooks/`, `src/schemas/`, `src/constants/`, `src/types/` and `src/prompts/` stay flat files.
- **Shared code outside components**, by kind: `src/schemas/` Zod schemas, `src/types/` types only, `src/constants/` fixed values, `src/utils/` pure helpers, `src/lib/` only integrations with outside services (AI, DB, auth), `src/services/` server-only feature use cases built on `src/lib/` (what we ask the AI or the DB for a feature), `src/prompts/` typed prompt functions (move to `packages/shared` in step 8). Code used by a single component stays in its `<name>.model.ts`.
- **Tests:** `<file>.test.ts` next to the file under test. E2e specs are the exception: `e2e/<flow>.spec.ts`, since they test flows, not one file. Helpers and fixtures shared by unit tests live in `src/test/`.
- **Route folders** in `src/app/` hold only Next.js route files (`page.tsx`, `layout.tsx`, `route.ts`, ...); UI lives in `src/components/`.
- **Imports:** use the `@/*` alias inside `apps/web`.
- **Comments:** don't add them by default. Clear names and small functions should explain the code. Comment only code that is genuinely hard to follow (a non-obvious algorithm, a workaround, a surprising constraint), and say why, not what. At most 2 lines each.
- **Styling:** Tailwind utility classes. Keep markup semantic and accessible (labels for inputs, proper headings, keyboard support).
- **Commits:** Conventional Commits, e.g. `feat(web): ...`, `fix(web): ...`, `chore: ...`.

## AI integration rules

- **API keys live only on the server** (`.env.local`, route handlers, Server Actions). Never expose them to the browser or the mobile app.
- **Single entry point for models:** `src/lib/ai/` exports a `getModel()` helper that returns the `AI_MODEL` gateway ID. Other code must not read model config directly. Models go through Vercel AI Gateway, so adding OpenAI later is an env change, not a rewrite.
- **Structured output:** for questions and feedback, use `generateText` with `Output.object({ schema })` and Zod schemas from `packages/shared` (in `src/schemas/` until step 8).
- **Mock interview turns:** the model classifies the candidate's last message (an attempt, "I don't know", a request for clarification, or unclear for anything else) and, for an attempt, writes a follow-up or a short transition. A clarification is written by a second call that never sees What They Look For, so it cannot reveal it. The code decides what happens next and takes the next question from the list. Turns are checked, then sent to `useChat` whole, not streamed word by word: they are short.
- **Prompts** live in `src/prompts/` (moving to `packages/shared/prompts/` in step 8) as typed functions, not as inline strings scattered across the code.
- **Error handling:** every AI call is wrapped in `try/catch`, logged on the server, and shown to the user as a friendly message.
- **Model IDs** come from `AI_MODEL` in `provider/model` form (e.g. `anthropic/claude-haiku-…`), never hardcoded.
- During development, prefer a cheaper model (Haiku) to keep API costs low.

## Environment variables

```bash
# apps/web/.env.local  (never commit this file)
AI_GATEWAY_API_KEY=
AI_MODEL=
DATABASE_URL=
AUTH_SECRET=
```

Keep `apps/web/.env.example` in git with the keys the app reads today, with empty values. Add a key there when code starts reading it.

## Data model (draft)

```
User              id, email, name, createdAt
Profile           id, userId, cvText, updatedAt
InterviewSession  id, userId, model, status (active | completed), createdAt
Question          id, sessionId, category (technical | behavioral | experience),
                  difficulty (easy | medium | hard), text, whatTheyLookFor
Message           id, sessionId, role (user | assistant), content, createdAt
Feedback          id, sessionId, overallScore, summary,
                  items (json, one per question: score, strengths, weakPoints, modelAnswer)
Flashcard         id, userId, front, back, sourceSessionId, nextReviewAt
```

## Roadmap

Current focus: **frontend + backend running locally.**

1. Monorepo setup + Next.js app running locally
2. CV form (UI only)
3. Route handler that validates input with Zod
4. Connect to Claude and render generated questions
5. Mock interview chat
6. Structured feedback at the end of a session
7. Prisma + PostgreSQL + auth + session history
8. `packages/shared` with shared schemas and types
9. Progress dashboard + tool calling for flashcards
10. Expo mobile app: login, flashcards, notifications
11. Tests, CI, README with demo GIF
12. Deployment (to be decided)

## Do not

- Do not commit `.env*.local` files or API keys.
- Do not call the Claude API from client components.
- Do not add Kubernetes or other heavy infrastructure; this is a portfolio project. Docker Compose for local development is fine.
- Do not refactor unrelated code while working on a task.

## Agent skills

### Issue tracker

Local Markdown: specs and tickets live in `.scratch/<feature>/`. See `.claude/docs/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `.claude/docs/domain.md`.

### Feature workflow

Every feature (a roadmap step or user story) goes through these steps in order:

1. `/grill-with-docs`: interview to settle the decisions. Writes `GLOSSARY.md` terms and ADRs in `docs/adr/` as they come up. Use `/grill-me` for small decisions that need no docs.
2. `/to-spec`: turn that conversation into `.scratch/<feature>/spec.md`. It asks nothing, so the grilling must come first.
3. `/to-tickets`: split the spec into `.scratch/<feature>/issues/NN-<slug>.md`, each with its blocking edges.
4. `/implement`: one session per ticket. It ends with `matt-code-review`.
5. One commit for the whole story, after all its tickets are done.

For work too big for one session (e.g. roadmap step 7: Prisma + auth + history), start with `/wayfinder` instead.

### Code review

Matt's `code-review` skill may be installed as `matt-code-review`, because Claude Code's built-in `/code-review` shadows the name. Whenever one of his skills (`implement`, `implement-spec`, `tdd`, `ask-matt`, `retro`) says `code-review`, run Matt's skill under whichever name it has. The built-in `/code-review` runs only when the user types it.

When it reports findings, from either axis (Standards and Spec):

- One ranked list per axis, most critical first: `N. [Confidence: NN%] <one-line issue> — <why it matters, file:line>`, then an indented line `Fix: <the concrete change you would make>` (or `Fix: none needed, because …` when it should stay as is).
- Confidence is the honest estimate that it's a real, worth-fixing issue. Report doubtful findings at low confidence instead of dropping them; a 30% finding is still listed.
- Say so explicitly when a category turned up nothing.
- Never fix critical findings yourself. Only mechanical smells (unused imports, dead code, formatting) may be fixed directly, listed separately under "Auto-fixed".
