---
name: pr-description
description: Writes the PR title and body for this repo's current story, filled into .github/pull_request_template.md. Prints it for copying.
argument-hint: "[branch-or-ref]"
disable-model-invocation: true
---

Write the title and body of a pull request for the user to paste. The text is always in English.

Target: `$ARGUMENTS` if given, otherwise the current branch.

## 1. Gather the change set

- Committed: `git log main..<target> --oneline` and `git diff main...<target>`.
- When the target is the current branch, also `git status --short`, `git diff` and `git diff --staged`. The user commits a whole story in one commit, so the work is often still uncommitted, even on `main`. Describe the change set the user is about to commit, and list any file that looks unrelated to the story (scratch files, stray config) so they can leave it out.
- A failing git command or an empty change set: say so and stop.

Read the diff itself; commit messages are a hint, not the source.

## 2. Find the story

Stories live in `.scratch/<feature>/`: `spec.md` and `issues/NN-<slug>.md`. Match the diff to the feature and to the tickets it completes. `.scratch/` is gitignored, so reviewers on GitHub cannot open these files: name the feature and list the ticket titles, and carry the spec's intent into the Description rather than relying on the path.

No matching story: ask the user what the PR is for.

## 3. Title

Conventional Commits, as `CLAUDE.md` defines them: `<type>(<scope>): <summary>`, e.g. `feat(web): add Interview Session form`. Types: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`, `ci`. Scope is the workspace (`web`, `mobile`, `shared`), omitted for repo-wide changes. Summary in the imperative, lowercase, under ~70 characters, using `GLOSSARY.md` terms.

## 4. Body

Fill `.github/pull_request_template.md`: keep its headings, order, checkboxes and HTML comments exactly; delete a section only where its comment says so.

- **Description**: what changed and why, as short bullets, grouped by behaviour, from the Candidate's or the developer's point of view, in `GLOSSARY.md` terms.
- **Spec / tickets**: feature name and the ticket titles this PR completes (see step 2).
- **Type of change**: tick what applies. Breaking change only when env vars, routes, the database schema or another contract changes.
- **How has this been tested?**: tick only checks that actually ran, in this session or by the user's word, and add the result. Name what was not tested plainly.
- **Screenshots**: for UI changes, a short placeholder telling the user which screens and states to capture.
- **Notes for the reviewer**: decisions a reviewer would question (cite the ADR in `docs/adr/` if one exists), new env vars or dependencies, follow-ups.

Write for a reviewer who knows the codebase but not this change: short, concrete, file names only where they help find something.

## 5. Output

Print the title on its own line, then the whole body in one fenced `markdown` block. Below it, a few lines in the user's language listing what to check before opening the PR: files to leave out, untested parts, screenshots to add.

Stop there. Branching, committing, pushing and opening the PR are the user's. Only if the user asks in the same message, and the branch is already pushed, run `gh pr create --title … --body-file …` with the text exactly as printed.
