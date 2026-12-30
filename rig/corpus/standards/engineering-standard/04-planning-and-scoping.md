# 04 · Planning and scoping

How to find the full extent of a change, how to keep it the smallest complete change, and how to write
plans that other agents can execute without guessing.

---

## 1. Find the full scope before you edit

A change is complete when every place that depends on the old behaviour has been updated. Agents most
often fail here: the function is fixed but the fixture, the second code path and the doc still assume the
old behaviour.

### 1.1 The scope list
Before editing shared code, write down (in your notes, not necessarily in the report):

| Reach | How to find it |
|---|---|
| Direct callers | `grep -rn "<name>(" <src dirs>` |
| Indirect references | String-keyed registries, dependency-injection wiring, reflection, `getattr`, route tables, task names |
| Tests | `grep -rn "<name>" tests/`; tests whose names describe the behaviour |
| Fixtures and sample data | Fixture readers, JSON/YAML fixtures, seed scripts, snapshot files |
| Configuration | Env vars, config schemas, `.env.example`, the configuration reference doc |
| Public contracts | API schemas, generated clients (e.g. OpenAPI → `schema.gen.ts`), frontend types, exported symbols |
| Registration points | Router includes, background-task includes, guard allowlists (`06 §3`) |
| Variants | Every mode/tenant/product line the shared code serves (`06 §6`) |
| Second code paths | Other entry points that do the same job (e.g. normal upload and packet upload) |
| Docs | Product, architecture, configuration, runbooks, docstrings, the harness (task router, recipes) |

### 1.2 Check what the change could break for users
- Could it destroy or corrupt data? (Migrations, bulk updates, normalisers.)
- Could it expose data across tenants or users?
- Could it break callers outside this repo (API consumers, Excel add-ins, scheduled jobs)?
- Could it change a number someone acts on?

That is scope. Extra features are not.

### 1.3 Use the task router
The orientation file's task router (`18 §2`) lists, for each common task, the files that must **change
together**. For example (WinOps): *"Dashboard number or endpoint → adapter, fixture/Postgres readers,
dashboard handler, frontend `types.ts`, API and contract tests."* If your task is in the router, its
"change together" column is the minimum scope.

---

## 2. The smallest complete change

Take the **first** option that fully works:

1. **Does it need to exist?** Skip features, options and flexibility nobody asked for. Name what you
   skipped in one line in the report. A vague request ("build me X") gets the smallest version that does
   the core job.
2. **Is it already in this codebase?** A helper, component, service or pattern. Use it the way the
   surrounding code does.
3. **Standard library or a platform feature?** Use it, unless the project has its own equivalent. A house
   component beats a native widget.
4. **An installed dependency?** Use it. Never add a dependency for a few lines (`05 §6`).
5. **Can it be one line a reader understands at a glance?** One line.
6. **Otherwise:** the minimum code that works.

### 2.1 Rules
- **No speculative code.** No abstraction, wrapper, option, config flag, plugin point, type conversion or
  boilerplate "for later".
- **Deletion beats addition.** If removing code solves it, remove code.
- **Keep the structure the codebase already has**: its layers, interfaces and conventions. Do not
  introduce a new pattern in one corner.
- **Keep values in the form the platform gives you.** Don't convert a `Decimal` to `float` and back, or a
  date to a string and back, without a reason.
- **The shortest diff wins, once you know everything it must touch.** A clever one-liner that needs
  decoding is not short.
- **Between equal-size options, take the one that is correct on edge cases.**
- **Moving or merging code keeps its error handling and validation.**

### 2.2 Never cut
Validation at trust boundaries; error handling that prevents data loss; security controls;
accessibility; calibration that real hardware or real data needs; anything the user explicitly asked for.

### 2.3 Known shortcuts are labelled
A shortcut with a known limit gets a comment in exactly this form:
```python
# shortcut: <the limit>, <when to upgrade>
# shortcut: loads all rows into memory, switch to streaming above ~100k rows
```
These form a debt ledger that can be listed with `grep -rn "shortcut:"`.

### 2.4 Bug fixes
1. Reproduce it (ideally as a failing test).
2. `grep` every caller of the function you will touch.
3. Fix the **root cause once, in the shared code**, not at each symptom site.
4. Check the second code paths and the other variants for the same bug.

---

## 3. Planning multi-step work

### 3.1 When to write a plan
Write a plan when the work takes more than one PR, touches more than one subsystem, or will be executed by
another agent. Plans live with the work (e.g. `docs/superpowers/plans/<date>-<topic>.md` or
`.context/plans/`), local-only unless the team keeps plans in the repo.

### 3.2 Plan shape (required)
```
Goal: <one paragraph: the user-visible outcome>
Parent branch: <branch checked out when the feature starts>
Target branch for the final PR: <stated by user/workspace, else default>
Assessment: <verdict from 03, if this started as a suggestion>

Task 0 — Create the feature branch
  git switch -c feat/<feature> <PARENT>; git push -u origin feat/<feature>

Task 1 — <what changes>
  Work branch: <type>/<one-change>
  First test: <file::test_name — what it asserts>
  Files, in edit order: <path>, <path>, ...
  Commit: <type>(<scope>): <summary>
  PR: <work branch> → feat/<feature>
  Evidence: <commands to run and expected result lines>

Task 2 — ...

Task N-1 — End-to-end evidence on the feature branch
  <the commands that prove the whole feature works together>

Task N — Final PR: feat/<feature> → <PARENT>
  Merge note links every work PR.
```

### 3.3 Task sizing
- One task = one behaviour plus its tests = one commit = one PR, green on its own.
- If a task needs "and" to describe, it is probably two tasks.
- Do not split related code, tests and docs into separate tasks just to raise the task count.
- Stack work branches only when the plan says so explicitly.

### 3.4 Record decisions
When the plan embodies a decision with lasting consequences (a data source choice, a storage engine, an
architecture boundary), write a short decision record (`templates/decision-record.md`): decision, context,
options considered, rationale, consequences. Bid & Tender's architecture doc keeps a *Key Design
Decisions* table with a rationale column for exactly this reason: "calamine over openpyxl: 10× faster;
openpyxl banned from production read paths" is a decision a future agent must not undo by accident.

### 3.5 Track build status honestly
For a large multi-part build, keep a build-status ledger (`templates/build-status.md`). The rule from
Winnie's ledger: **a line is ticked only when it runs end to end on the local stack and has a test or a
recorded live check.** Partially done items are marked `[~]` with what remains named. Items "built but not
live-tested" say so in brackets.
