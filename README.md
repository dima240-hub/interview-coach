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

Then follow the feature workflow in [`CLAUDE.md`](./CLAUDE.md#feature-workflow): `/grill-with-docs` → `/to-spec` → `/to-tickets` → `/implement`. The per-repo skill configuration lives in [`docs/agents/`](./docs/agents/).
