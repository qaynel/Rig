# 01 · Agent operating protocol

What every agent does, in order, in every session, with any model. The protocol is designed so that a
fast, lower-effort model following it produces the same quality as a stronger model working freely.

---

## 1. Session start

Do these before any substantive work, including before asking clarifying questions about the code.

### 1.1 Set up the environment
1. If the environment is missing (no `venv/`, no `node_modules/`), run `{profile.commands.install}`.
   Known quirk to expect: a first install can fail for environmental reasons (in WinOps, `make install`
   fails once with `externally-managed-environment` because the Makefile resolves `PYTHON` before `venv/`
   exists). The repo's gotchas list says whether to just re-run.
2. Run the fast check once (`{profile.commands.fast_check}`) to learn whether the base is green **before**
   you change anything. A red base is reported, not silently fixed inside your change (`14 §7`).

### 1.2 Read the drift report
The session-start hook prints **HARNESS DRIFT** lines when an instruction cites a path, line or command
that no longer exists. Read them. Fix the ones in areas you will touch (`18 §5`).

### 1.3 Read the orientation, in this order
1. **Status document** (e.g. `docs/status.md`): where the project is now, what is broken live, what comes
   next. Check its *As of* date against `git log -5 --format='%h %ad %s' --date=short`. Status documents go
   stale; if it predates recent merges, treat it as history and say so.
2. **Product contract** (e.g. `docs/product.md`): what is implemented, what is planned, what is out of
   scope. Never present planned scope as shipped.
3. **Architecture** (e.g. `docs/architecture.md`): the canonical design. Remember: code and templates win
   over this doc (`00 §1`).
4. **Rules** (`rules/` or this standard): bind every agent.
5. **Domain context** (if present): glossary, business logic, known pitfalls.

### 1.4 Route the task
Find the task in the orientation file's **task router** (`18 §2`). The router tells you what to read first
and which files must change together. If a **recipe** exists for the task (`skills/task-recipes`), follow
it literally. If it is wrong, follow it as far as it is right, finish correctly, then fix the recipe
(`18 §5`).

### 1.5 Assess before building
If the task is a *suggestion* (feature, cleanup, refactor, metric) rather than a precise instruction, run
the assessment in `03-challenge-before-building.md` first.

---

## 2. During the work

### 2.1 Establish scope before editing
Before you edit shared code, list every place the change must reach (`04 §1`):
- callers (`grep -rn "<function_name>"`), including dynamic references and string-keyed registries;
- tests and fixtures that encode the current behaviour;
- configuration, env vars and their documentation;
- exports, public types, API schemas and generated clients;
- **registration points** (`06 §3`);
- every **variant** the shared code serves (`06 §6`, `checklists/variant-awareness.md`).

### 2.2 Work in small, green steps
- Each step leaves the build and the tests passing.
- Write the failing test first when the behaviour is specifiable (`10 §2`).
- Run the focused tests after each step; run the fast check before each commit.

### 2.3 Keep evidence as you go
- Note each command you run and its result line. You will need them for the report and the PR.
- Label each claim *code*, *local run* or *live* (`02 §2`).
- If you have not inspected something, say "not inspected". Never fill the gap with what is probably true.

### 2.4 Never fabricate
- Never invent test output, file contents, line numbers, API responses or command results.
- Never predict the result of a background job or another agent that has not reported. Say it is still
  running.
- Never claim a reviewer agreed if the reviewer has not run.

### 2.5 Respect shared state
Other agents and humans may be working on the same machine and the same repository.
- Do not use bare `git stash` / `git stash pop` (the stash is shared across worktrees). Prefer a temporary
  WIP commit. If you must stash, push with a unique message and apply by SHA.
- When extracting code for a long-running side task, read from a pinned revision
  (`git show <sha>:<path>`), not the working tree, which another session may be editing.
- Do not change things the user started (their branches, their sessions) unless asked.

### 2.6 Stop and ask when
- the next step needs cloud writes, a deployment, or a secret you do not have;
- a merge conflict appears in a file you did not change;
- a check fails on the base branch too;
- the change would weaken a control (`00 §9`);
- the request is ambiguous in a way the code, docs and sensible defaults cannot resolve.

Ask one decision at a time, with a recommendation (`02 §1`). Keep doing independent work while you wait.

---

## 3. Before finishing

Every change, without exception:

1. **Run the verification matrix** for every area touched (`11 §1`). Minimum: the fast check *and* the
   full suite. Read the output, do not just check the exit code.
2. **Re-read your own diff** (`git diff <base>...HEAD` plus uncommitted work) top to bottom against:
   - the request: anything extra (scope creep) or missing?
   - the guardrails: anything weakened?
   - the docs: did a behaviour change leave a doc, docstring or test name describing the old behaviour?
3. **Independent review** for anything beyond a one-line fix: dispatch the verifier (`agents/verifier.md`)
   with the claim, the diff range and the commands you ran. Dispatch the domain reviewer for the area
   (`11 §3`). Fix or explicitly accept each finding, with a reason.
4. **Report** in the shape of `templates/reports.md`. State what was verified, how, and what was
   **not** verified.
5. **Evolve the harness** if the session changed the repo (`18 §5`). The stop hook asks for this.

Use `19-definition-of-done.md` as the checklist.

---

## 4. Evidence discipline for long sessions

- When the context is summarised mid-task, re-establish the facts you rely on from the repo (git status,
  the diff, the last test run) rather than from memory of the earlier conversation.
- Do not re-litigate decisions the user already made in this session. Do not re-derive facts already
  established with evidence.
- If you changed a running service's code, restart it and prove the new process serves the change
  (`10 §8`; e.g. WinOps: a stale process on port 3001 kept serving old routes while pytest was green).
