---
name: ship-pr
description: Use whenever work is ready to leave the machine — creating a work branch, committing, pushing, opening a pull request, writing the merge note, and merging. Encodes the required branch → PR → "why this is merged" note → merge-commit workflow and the commit-size rules.
---

# Ship a change

The workflow is fixed (Engineering Standard `14`). The git-flow hook blocks the common ways to break it
(pushing to a protected branch, force push, `git add -f`, squash/rebase merge, `--no-verify`).

## 0. Branch roles

```
integration branch:  {profile.branches.integration}   (never push directly; the hook blocks it)
feature branch:      feat/<feature>, pushed once at creation, then only through PRs
work branches:       <type>/<what-it-changes>  →  PR into <BASE>
release:             integration → {profile.branches.release} — opened LAST; the user merges it
```

`<BASE>` is the feature branch for plan work; the integration branch only for a stand-alone one-PR change.

## 1. Branch

```bash
git fetch origin
git switch -c <type>/<what-it-changes> origin/<BASE>
```

`<type>` is `feat`, `fix`, `chore`, `docs`, `test`, `build` or `refactor`. The name says what the change
does to the product, never a workspace, agent or tool name. A stacked branch starts from its parent work
branch and its PR targets that parent.

## 2. Commit

- One behaviour-and-test commit per work branch, green on its own.
- Before **every** commit, run `{profile.commands.fast_check}`. Don't commit red. If the base was already
  red, say so in the PR body and fix that first, in its own change.
- Message: `<type>(<scope>): <imperative summary>`. Check style with `git log --oneline -15`.
- No padding: no whitespace-only, split-then-rejoin, or "fix typo in previous commit" commits.
- Stage named paths. Never `git add -A` blindly; never `git add -f`. Local-only files stay ignored.

## 3. Verify before pushing

Follow the `verify` skill: fast check, full suite, area matrix, re-read
`git diff origin/<BASE>...HEAD` top to bottom, dispatch `verifier` (and `data-reviewer` /
`guardrail-reviewer` where the verify skill says). Fix or explicitly accept every finding.

## 4. Push and open the PR

```bash
git push -u origin HEAD
gh pr create --base <BASE> --title "<type>(<scope>): <summary>" --body-file .context/pr-body.md
```

`.context/pr-body.md`:

```markdown
## What
<2–4 bullets: behaviour that changed, files that matter>
## Why
<plan file + task number, or user goal; assessment verdict if it began as a suggestion>
## Evidence
- `<fast check>` → <summary line>
- `<full suite>` → <summary line>
- <area command> → <summary line>
- verifier: <VERIFIED / findings addressed>
## Not verified
- <e.g. live database not exercised; staging not deployed>
```

If the environment provides a way to link PRs to the workspace, link it. Mention the PR by URL in reports.

## 5. Checks

```bash
gh pr checks <number> --watch     # if it prints "no checks reported", say so in the merge note
```

Never merge with a failing check; fix it with a new commit. "No checks reported" is allowed only with the
*Automated checks* justification in the merge note. Confirm CI is actually able to run jobs before relying
on it.

## 6. Merge note, then merge

Write `.context/merge-note.md` and post it **before** merging:

```markdown
### Why this pull request is being merged
- **Goal served:** <plan task / user goal>
- **Evidence:** <commands and result lines; reviewer verdicts>
- **Automated checks:** <"gh pr checks reported N passing" | "No automated checks ran: CI (<file>) only triggers on PRs into <branches>. Merged on local evidence instead: <fast check> → <line>; <area tests> → <line>; <reviewer> → <verdict>.">
- **Risk and rollback:** <what could break>; `git revert -m 1 <merge sha>` undoes it
- **Follow-ups:** <none / issue or plan task>
```

```bash
gh pr comment <number> --body-file .context/merge-note.md
gh pr merge <number> --merge --delete-branch
git switch <BASE> && git pull --ff-only
```

Then check that local-only kit links survived the branch switch (`ls -la CLAUDE.md .claude`); if missing,
run `{profile.kit.linker}`.

Use `--merge` so every small commit stays in history.

## 7. Stop conditions: ask the user, don't improvise

- Any PR whose base is `main` or a release branch.
- A merge conflict in a file you did not change.
- A check that fails on the base branch too.
- Anything that needs cloud writes or a deployment.
