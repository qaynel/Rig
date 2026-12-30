# 18 · The agent harness

The harness is everything that tells agents how to work in a repo: the orientation file, rules, skills,
reviewer agents, hooks, settings and the learnings inbox. Its purpose: **let a lower-effort model do the
work as well as a stronger one.** That means exact paths, exact commands, known traps and ready-made
recipes, all kept true as the code changes.

---

## 1. Components

| Component | Location (Claude Code) | Purpose | Size guide |
|---|---|---|---|
| Orientation file | `CLAUDE.md` (+ `AGENTS.md`, Cursor rule pointing to it) | Entry point for every session | ≤ ~250 lines |
| Rules | `rules/` | Tool-neutral policies binding every agent and human | Short files, one topic each |
| Skills | `.claude/skills/<name>/SKILL.md` | Procedures invoked for a task type | Each ≤ ~130 lines |
| Reviewer agents | `.claude/agents/<name>.md` | Read-only reviewers with fixed report shapes | Each ≤ ~60 lines |
| Hooks | `.claude/hooks/*.py` + `settings.json` | Drift check, guards, stop reminder | Tested scripts |
| Settings | `.claude/settings.json` | Allowed/denied commands, hook wiring | Narrow allow-list |
| Learnings inbox | `.claude/learnings.md` | Append-only lessons awaiting graduation | Pruned every session |
| Status doc | `docs/status.md` (local) | Where the project is right now | One page |
| This standard | `engineering-standard/` | The rules behind it all | — |

## 2. The orientation file

Templates: `templates/CLAUDE.md.template`. Required sections, in this order:

1. **What this is**: one paragraph. What is implemented, what is planned, what is frozen. Never present
   planned scope as shipped.
2. **Start here**: numbered steps for every session (install, read drift, read rules, find task in router,
   follow recipe, ship with the ship skill, verify and evolve before finishing).
3. **Read first**: the ordered list of docs (status → product → architecture), with "code wins over docs".
4. **Layout**: a table of paths and what lives there. Every top-level directory and every significant
   subdirectory has a row (a drift checker enforces this).
5. **Task router**: a table of **task → read first → change together**. This is the most valuable table in
   the harness. "Change together" lists every file that must move as a set. Example rows:

   | Task | Read first | Change, together |
   |---|---|---|
   | Dashboard number or endpoint | architecture → *Cost basis*; domain skill | adapter, fixture/DB readers, dashboard handler, frontend types, API + contract tests |
   | New collector / product metric | architecture, engineering policy | source contract, collector, product mapping, storage, API/UI, completeness/parity tests |
   | Auth / access | architecture → *Security* | security module, both handlers, frontend auth |
   | IAM / template | architecture → *IAM* | template, IAM tests, conformance manifest |
   | Live failure in logs | `triage-live-logs` skill | diagnose with evidence first; never fix by weakening a control |

6. **Guardrails (non-negotiable)**: the repo's invariants, each backed by a test.
7. **How to work here**: communication rules, challenge before building, be specific, three kinds of
   evidence, re-verify before reporting (pointing to this standard).
8. **Shipping work**: branch shape and who merges what (pointing to `14` and the ship skill).
9. **Local-only material**: what must never reach the remote.
10. **Project agents and skills**: a table of name, kind, when to use.
11. **Commands**: install, fast check, full suite, frontend suite, DB tests, local run.
12. **Gotchas**: graduated lessons that cost time (`§5`).
13. **Harness**: where the kit lives, how discovery works per tool, hooks, the evolution loop, kit tests.

Rules for the orientation file:
- Every claim cites a `path` or a command.
- Product facts the docs already state are **linked, not copied**.
- Keep it under ~250 lines; push detail into skills and docs.

## 3. Skills, agents and rules

### 3.1 Skills (procedures)
Ready-made versions are in `skills/`. Every repo should have at least:
- **`verify`**: the area → command matrix and the evidence report format (`11 §1`).
- **`ship-pr`**: exact commands for branch → commit → PR → merge note → merge (`14`).
- **`task-recipes`**: recipes for the repo's common changes (`§3.3`).
- **`evolve-harness`**: the end-of-session loop (`§5`).
- **`triage-live-logs`**: inventory, signature table, findings format (`16 §6`).
- **A domain skill**: domain facts agents get wrong (e.g. cost metrics, billing data flavours, line-item
  types, why two figures disagree).

### 3.2 Reviewer agents
Ready-made versions are in `agents/`. Each is **read-only** (tools: read, grep, glob, bash for read-only
commands), states what to read first, gives a numbered checklist, and specifies an **exact output format**.
They never edit; they report.

### 3.3 Recipes
- At most ~15 lines each.
- Exact files **in edit order**.
- The **test to write first**.
- The commands to run, with **expected output**.
- Known traps for that task.
- Pattern for every recipe: write the test → see it fail → smallest change → fast check → commit.
- Template: `templates/recipe.md`.
- If you followed a recipe and it was wrong, fix the recipe in the same session.

### 3.4 Rules
Tool-neutral policies in `rules/` (or this standard). Tool-specific how-tos (skills, hooks) live elsewhere
and point back to the rules.

## 4. Hooks

| Hook | Event | Does | On failure |
|---|---|---|---|
| Drift check | Session start | Verifies every backticked path in the harness exists, every `path:line` is within the file's length, every `make <target>` exists, every tracked top-level/significant directory is named in the orientation file. Records a fingerprint of repo state. | Prints **HARNESS DRIFT** lines |
| Read-only cloud guard | Before each shell command | Blocks mutating cloud CLI calls and deploy commands (`12 §1.3`) | Exit 2 with the reason; the agent sees it |
| Git-flow guard | Before each shell command | Blocks pushes to protected branches, force push, `--no-verify`, `add -f`, wrong merge modes, config writes (`14 §8`) | Exit 2 with the reason |
| Stop reminder | When the agent stops | If the session changed the repo and the harness was not evolved since, blocks once and asks for `verify` + `evolve-harness` | Exit 2 once |

Rules:
- Hooks are **best-effort, not security boundaries** (`12 §1.2`). Say so in their docstrings.
- Hooks have **tests** in the kit (`kit/tests/`).
- Bypasses are environment variables set by the human launching the agent.
- Settings keep a **narrow allow-list** (specific `make` targets, test runners, read-only git and `gh`
  commands) and explicit denies for dangerous variants (e.g. `git diff --output`, `--ext-diff`,
  `--textconv`, which can write files or run programs).
- Never add broad permissions (`Bash(*)`, `git push:*`, `aws:*`).

### 4.1 Cross-tool truth
- Claude reads `CLAUDE.md`; Codex reads `AGENTS.md`; Cursor reads an always-apply rule. Point all three at
  the same instructions.
- **Hooks installed for one tool do not run in the others.** Codex and Cursor must run the same checks
  explicitly (the orientation file says so).
- **Never claim cross-tool enforcement from a file's presence.**

## 5. The self-evolution loop

Run at the end of every session that changed the repo (the stop hook asks), when the session start prints
drift, or when you hit a surprise another agent would also hit. "No change needed" is a valid outcome.

1. **Drift.** Run the drift checker. Fix every finding: update the path, line number or `make` target, or
   delete the stale claim. Result: "no drift".
2. **Coverage.** For what this session changed:
   - each new directory or module has a layout or task-router line;
   - each new env var appears in the relevant recipe and the configuration reference;
   - each new `make` target or script is in *Commands* and the `verify` matrix;
   - each new invariant test is in the guardrail reviewer's table.
3. **Lessons.** For every surprise that cost a retry (a command that failed for a non-obvious reason, a
   wrong assumption, a misleading doc), append one line to the learnings inbox:
   `- YYYY-MM-DD · <symptom> → <cause> → <fix> (evidence: path:line or command)`
4. **Graduate.** A lesson seen twice, or one that would have saved more than 10 minutes, moves into the
   skill or the *Gotchas* list where an agent will meet it at the right moment, and is deleted from the inbox.
5. **Recipes.** If you did a kind of task with no recipe, add one. If a recipe was wrong, fix it.
6. **Prune.** Delete anything now false or duplicated. Keep the orientation file under ~250 lines. Every
   claim cites a path or a command.
7. **Check the kit.** Strict drift check and kit tests both pass.
8. **Review.** If you added or changed a skill, agent, hook or rule (not just a path fix or a learnings
   line), dispatch the harness curator and address its findings.
9. **Commit the kit**, staging only your own files (other workspaces may be editing it):
   `git -C <kit> add <files>; git -C <kit> commit -m "evolve: <what changed> (from <branch>)"`.
10. **Mark it done** (e.g. `harness_check.py --mark-evolved`) so the stop hook knows.

Never, during the loop:
- weaken a guardrail, hook or reviewer checklist to get past a block;
- write a claim you have not verified in this session ("should", "probably");
- copy product facts the code or docs already state (link instead);
- commit the kit's contents into the product repo.

## 6. Local-only tooling

### 6.1 What stays local
Agent instructions (`CLAUDE.md`, `AGENTS.md`, `.claude/`, `.cursor/`, `.codex/`), MCP configuration and
credentials, local status docs, planning notes, reference apps and mockups, and scratch space (`.context/`).

### 6.2 How
- **Gitignored and untracked.** Verify with **both** `git check-ignore -v <path>` and `git ls-files <path>`.
  An ignore rule does not untrack a file that is already tracked.
- **A repo-hygiene test** lists the local-only paths and fails if any is tracked or unignored.
- **Untracking a path** (recipe): add it to the hygiene test (expect fail) → add the ignore pattern (no
  trailing slash if it may be a symlink) → `git rm -r --cached <path>` (files stay on disk) → remove links to
  it from committed files → add it to `.dockerignore` if builds could see it → run the checks (expect pass)
  → note the restore command in the PR, because other checkouts crossing that commit lose their working
  copy.
- **Never rewrite remote history** to erase something already pushed as a routine step; that is a separate,
  user-approved operation.

### 6.3 The kit
- Keep the harness in a **local git repository** (e.g. `~/<project>-agent-kit`) that is never pushed.
- A **linker script** symlinks the kit's files into each workspace (`CLAUDE.md`, `AGENTS.md`, `.claude/`,
  `.cursor/rules/*.mdc`, `rules/`, `docs/status.md`, plans). Run it on workspace creation.
- Edit through the symlinks: the change is live in every workspace and revertible with `git -C <kit>
  revert <sha>`.
- Kit tests cover the hooks and the linker (repeated linking, preserving existing user files).

## 7. Learnings inbox

- Append-only lines in the fixed format (`templates/learnings.md`).
- Each line has evidence (a path, a command, a PR).
- Graduated lines are deleted from the inbox (with "Graduated to <where>" noted in the line until the next
  prune, if useful).
- The inbox is reviewed by the harness curator for bloat.

## 8. Harness quality bar (what the curator checks)

1. **Truth**: every path, symbol, env var, `make` target and `path:line` resolves.
2. **No weakened controls**: no guardrail removed or softened; no blocked pattern dropped from a hook; no
   broad allow entry added; no reviewer checklist item deleted without reason.
3. **Actionable for a weak model**: imperative, ordered, each step ending in a checkable result. Vague lines
   ("handle errors appropriately", "follow best practices") are rejected.
4. **No bloat or duplication**: a fact lives in one place; product facts in docs, not the kit; recurring
   learnings graduated.
5. **Tests**: hook behaviour changes have tests; kit tests pass.

A green drift check verifies paths and commands, **not meaning**. After an architecture change, compare the
orientation file, recipes and reviewer checklists against the product and architecture docs and the code.
