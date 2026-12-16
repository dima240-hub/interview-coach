# AI Interview Coach

Prepare for technical job interviews: paste your CV and a job description, get tailored questions, run a mock interview with Claude, and get structured feedback.

## Running locally

**With Docker** (needs only Docker):

```bash
docker compose up --build
```

**Without Docker** (needs Node from [`.nvmrc`](./.nvmrc) and pnpm via `corepack enable pnpm`):

```bash
pnpm install
pnpm --filter web dev
```

Either way the app runs at http://localhost:3101. Secrets go in `apps/web/.env.local`; the container starts without it.

## Production image

```bash
make image       # build the runtime stage of .dev/docker/app/Dockerfile
make image-run   # run it at http://localhost:3000 (IMAGE_PORT=3999 to use another host port)
```

The image holds only Next.js's standalone server and static assets (about 380 MB on disk, 93 MB compressed; the app itself is 38 MB on top of `node:24-slim`). Secrets are passed at run time from `apps/web/.env.local`, never built in. CI builds it on every PR but doesn't push it anywhere yet.

## Working with Claude Code

This repo is set up for [Claude Code](https://claude.com/claude-code) with Matt Pocock's engineering skills ([mattpocock/skills](https://github.com/mattpocock/skills)). They aren't committed here, so install them once:

```bash
npx skills add mattpocock/skills -g

# Claude Code's built-in /code-review shadows Matt's skill of the same name,
# so rename his to matt-code-review (CLAUDE.md refers to it by that name).
mv ~/.claude/skills/code-review ~/.claude/skills/matt-code-review
sed -i 's/^name: code-review$/name: matt-code-review/' ~/.claude/skills/matt-code-review/SKILL.md
```

Project settings in [`.claude/settings.json`](./.claude/settings.json) stop Claude from running `git commit`, `git push` and `gh pr create`: you commit and push yourself. Specs and tickets in `.scratch/` stay local and are not in git.

Then follow the feature workflow in [`CLAUDE.md`](./CLAUDE.md#feature-workflow): `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement`. The per-repo skill configuration lives in [`.claude/docs/`](./.claude/docs/).
