# 14 · Git, branches and pull requests

The shipping workflow is fixed so that every change is reviewable, revertible and traceable to a goal.
Agents follow it literally; the git-flow hook blocks the common ways to break it.

---

## 1. Branch shape

```
PARENT   = the branch checked out when the feature starts
FEATURE  = feat/<feature>          one per feature or plan, cut from PARENT
WORK     = <type>/<one-change>     cut from FEATURE, one PR into FEATURE, merged, deleted
finish   = PR FEATURE → PARENT
upstream = PARENT → integration branch → release branch   (the user merges the last hop)
```

### 1.1 Rules
1. **Never commit directly to `main`, release branches or the integration branch.** The hook blocks pushes
   to them.
2. **Create FEATURE from PARENT and push it once.** That first push is the only direct push to FEATURE.
   Every later change reaches it through a pull request. (Honour system: the hook cannot tell a feature
   branch from a work branch.)
3. **For each task**: update FEATURE, cut a WORK branch from it, commit, push, open a PR with base FEATURE,
   post the merge note, merge with a **merge commit** (no squash, no rebase), delete the WORK branch.
4. **Cut the next WORK branch from the updated FEATURE.** Stack WORK branches only when a plan says so; a
   stacked PR targets its parent work branch.
5. **When the plan is done**, run its end-to-end evidence on FEATURE, then open FEATURE → PARENT. Its merge
   note links every WORK PR it carries.
6. **An agent may merge FEATURE → PARENT** unless PARENT is `main` or a release branch. **Those are the
   user's to merge.** The final integration → release PR is opened last and merged by the user.
7. A target branch stated by the user or workspace in the current session overrides the default final PR
   target; record it in the plan. It never lifts the rule that the user merges into `main` and release
   branches.
8. **Never rename the current branch** without an explicit user instruction.
9. **Never rewrite remote history** (force push, rebase of pushed branches) as routine cleanup.

### 1.2 Branch names
- Say what the change does to the product: `feat/ce-mock-forecast`, `fix/reconcile-unknown-bucket`.
- `<type>` is one of `feat`, `fix`, `chore`, `docs`, `test`, `build`, `refactor`.
- **Never** use workspace, agent, model or tool names in branch names.

## 2. Commits

- **Each WORK branch carries one behaviour-and-test commit, green on its own.** Reviewable without
  arbitrary line-count limits.
- **Run the fast check before every commit.** Don't commit red. If the base was already red, say so in the
  PR body and fix that first, in its own change.
- **Message format**: `<type>(<scope>): <imperative summary>`, e.g.
  `fix(config): finish single-switch cleanup found in review`. Match the repo's style
  (`git log --oneline -15`).
- **No padding**: no whitespace-only commits, split-then-rejoin, or "fix typo in previous commit" for code
  that hasn't left the branch. Do not split related code, tests and docs to raise a commit count.
- **Stage named paths.** Never `git add -A` blindly. Never `git add -f` (it is the only way an ignored,
  local-only file reaches git; the hook blocks it).
- **Never `--no-verify`** (it skips the secret scan; the hook blocks it).
- End commit messages with the attribution lines the environment specifies, if any.

## 3. Pull requests

### 3.1 Opening
```bash
git push -u origin HEAD
gh pr create --base <BASE> --title "<type>(<scope>): <summary>" --body-file .context/pr-body.md
```
Never `gh pr create --base main` from an agent (blocked).

### 3.2 PR body: What / Why / Evidence / Not verified
```markdown
## What
<2–4 bullets: behaviour that changed, files that matter>
## Why
<plan file and task number, or the user goal; the assessment verdict if this began as a suggestion>
## Evidence
- `<fast check>` → <summary line>
- `<full suite>` → <summary line>
- `<area command>` → <summary line>
- verifier: <VERIFIED / findings addressed>
- <domain reviewer>: <verdict>
## Not verified
- <e.g. live database not exercised; staging not deployed; e2e needs credentials>
```

### 3.3 Linking
If the environment tracks PRs (e.g. a workspace tool), link every PR you create, including ones opened from
branches that are not checked out. Mention PRs with their full URL in reports.

## 4. Merge note, then merge

Post a comment titled **"Why this pull request is being merged"** **before** merging:

```markdown
### Why this pull request is being merged
- **Goal served:** <plan task / user goal>
- **Evidence:** <commands and result lines; reviewer verdicts>
- **Automated checks:** <one of the two forms below>
- **Risk and rollback:** <what could break>; `git revert -m 1 <merge sha>` undoes it
- **Follow-ups:** <none / issue or plan task>
```

**Automated checks** is required on every PR, in one of two forms:
- "`gh pr checks` reported N passing", or
- "No automated checks ran: CI (`<workflow file>`) only triggers on PRs into `<branches>`. Merged on local
  evidence instead: `<fast check>` → <line>; `<area tests>` → <line>; `<reviewer>` → <verdict>."

Work → feature and feature → parent PRs often fall in the second case. **Never merge with a failing
check.** Remember that "no checks reported" can also mean CI is broken (`10 §9`); check before relying on it.

```bash
gh pr comment <n> --body-file .context/merge-note.md
gh pr merge <n> --merge --delete-branch
git switch <BASE> && git pull --ff-only
```

Use `--merge` so every small commit stays in history. GitHub retargets PRs stacked on a deleted branch onto
its base.

## 5. After switching branches

Moving a checkout across a commit that untracks files **deletes your local copies of those files**. If the
repo has ever untracked local-only material (agent tooling, reference apps), check after each switch that
the local kit links and folders survived (`ls -la CLAUDE.md .claude`), and restore them from history or the
kit linker if not (`18 §6`). Record the restore command in the repo's gotchas.

## 6. Shared stash and worktrees

- The git stash is shared across worktrees; other sessions may push or pop it concurrently.
- Never use bare `git stash` / `git stash pop`. Prefer a temporary WIP commit.
- If you must stash: `git stash push -u -m "<unique-tag>"`, capture its SHA from
  `git stash list --format='%H %gs'`, restore with `git stash apply <sha>`, then drop the entry after
  re-finding it by tag.

## 7. Stop conditions: ask the user, don't improvise

- Any PR whose base is `main` or a release branch (the user merges those).
- A merge conflict in a file you did not change.
- A check that fails on the base branch too.
- Anything that needs cloud writes or a deployment.
- Any instruction that would require force-pushing, rewriting history or renaming a branch.

## 8. What the git-flow hook blocks

A pre-tool hook (`18 §4`) blocks, best-effort:
- pushing to a protected branch (`main`, `master`, release branches, the integration branch);
- force pushes;
- `git commit --no-verify`;
- `git add -f`;
- `gh pr create --base main`;
- `gh pr merge` without `--merge`, or with `--squash` / `--rebase`;
- `git config` writes, non-allowlisted `-c` keys, and environment assignments of git config variables
  (deny by default).

The human bypass is an environment variable set when launching the agent. The real boundary is GitHub
branch protection, which the user controls.
