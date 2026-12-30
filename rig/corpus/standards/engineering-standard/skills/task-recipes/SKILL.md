---
name: task-recipes
description: Step-by-step recipes with exact files, edit order, first test, and commands for this repo's common change types. Use before starting any of these; follow it literally, then fix the recipe via evolve-harness if it was wrong.
---

# Task recipes

Every recipe follows the same pattern: **write the test → see it fail → make the smallest change → fast
check → commit** (`ship-pr` skill). Paths are relative to the repo root. Read `CLAUDE.md` *Guardrails*
first.

The recipes below are **generic starting points** distilled from two production repos. Replace the
placeholders with this repo's exact paths, keep each recipe under ~15 lines, and add repo-specific traps.

## R0 · First-time setup in a workspace
1. Run `{profile.commands.install}`. If it fails for a known environmental reason (see Gotchas), follow the
   documented workaround (e.g. run it again).
2. Run `{profile.commands.fast_check}`. Expected: passes in <N> s. Slow or red invariant tests usually mean
   something unignored is being scanned (R6).

## R1 · Change or add a number / endpoint on a deterministic surface
1. Write the failing route/contract test (`tests/api/<surface>/`, `tests/contract/`).
2. Update shared aggregation (`<shared data source>`); fixed SQL lives in the DB reader with bound values.
3. Keep the fixture reader equivalent; update the port if the public contract changes.
4. Update the handler, serialisation and the reconciliation gate.
5. Update frontend types and client, product/configuration docs and UI tests together.
6. Run focused tests, fast check, full suite; dispatch `data-reviewer`. Run DB parity tests when storage changes.

## R2 · Add a data-source reader (adapter)
1. Read the port and the existing readers. Implement the bounded fact, period and freshness methods; reuse the shared aggregation.
2. Select it in the source factory. Reject dev-only sources in deployed environments; never silently fall back.
3. Dev-only dependencies go in dev requirements.
4. Test source selection and refusal; add contract/parity tests. Run the fast check and the verify matrix.

## R3 · Add a config switch or env var
1. Resolve it in the settings module; read at startup; reject unknown values. Never add a second mode flag.
2. Document in the configuration reference and `.env.example` (placeholders only).
3. Test valid, invalid and missing values, production refusal of local endpoints, and auth staying on in production mode. Monkeypatch the mode.

## R4 · Add or change a UI panel
1. Create `<Name>.tsx` and `<Name>.test.tsx`, copying an existing pair.
2. Wire it into the page with a typed panel state rendering loading/empty/error/partial.
3. Data with no source uses the not-connected component; never invented numbers.
4. Style only through design tokens.
5. Typecheck, unit tests; for visual changes run the app, measure overflow at the breakpoint set, screenshot.

## R5 · Add an architecture invariant
1. Add `tests/architecture/test_<invariant>.py`.
2. Add a manifest entry pointing `check:` at the test, and the register row.
3. Run the architecture suite.
4. Add a row to the `guardrail-reviewer` table (evolve-harness).

## R6 · The fast check is red
1. Read the first failing test and its first assertion. Don't rerun blindly.
2. Finding under a path you didn't touch: `git check-ignore -v <path>`. Local material must be gitignored. Never add scanner exclusions.
3. Format failure: run `{profile.commands.format}`, re-run.
4. Red on the base branch too: stop and tell the user.

## R7 · Keep a file or folder local-only
1. Add the path to the repo-hygiene test's local-only list. Run it; expect FAIL.
2. Add the ignore pattern (no trailing slash if the path may be a symlink).
3. If tracked: `git rm -r --cached <path>` (files stay on disk).
4. `git grep -n <path>`; remove or reword links in committed files.
5. Add to `.dockerignore` if builds could see it. Run the fast check; expect PASS.
6. Note in the PR the restore command for checkouts that cross this commit.

## R8 · Run the product locally
1. Start dependencies (`docker info`, then the DB target). Free the API port first (`lsof -nP -iTCP:<port> -sTCP:LISTEN`); the dev target must refuse a busy port.
2. Start any local cloud-API mock; run the collector against it.
3. Start the API; `curl` each route and check expected status codes (connected → 200, not connected → 404, same as production).
4. Start the frontend dev server; it proxies the API.
5. Never run collectors in production mode locally unless you intend to call the real API with your credentials.

## R9 · Add a database migration
1. Write the test that needs the new shape (repository or integration test); expect FAIL.
2. Add `alembic/versions/<NNNN>_<desc>.py`: additive, idempotent SQL; `down_revision` = previous number. If generated, change the generator and regenerate.
3. Update the ORM model with **exactly** matching column types; grep every writer of the column.
4. Update the field catalogue / data-model doc.
5. Apply on a fresh DB and on a DB at the previous head; run DB tests for real (not skipped); fast check; full suite.

## R10 · Add a background task
1. Write the task test with the queue in eager/test mode; expect FAIL.
2. Add the task in `<tasks dir>/`. **Register the module in the task app's include list** — otherwise it is enqueued and silently never runs.
3. Make it idempotent and resumable; emit progress events.
4. Run tests; enqueue once locally and confirm it ran in the worker log.

## R11 · Add an AI tool
1. Write positive, invalid-input, permission and no-mutation tests with the fake model client; expect FAIL.
2. Add a thin tool that validates and delegates to a service; reads use the product API with the delegated token; writes only file proposals.
3. Register the tool group at startup assembly; document routing in the prompt; keep prompt tests passing.
4. Run offline tests; run the relevant eval cases on the testing line; dispatch `ai-answer-evaluator` and `guardrail-reviewer`.

## R12 · Add a new variant (mode / product line)
1. Walk `checklists/variant-awareness.md` and list every layer in this repo.
2. For each layer, write the failing test, then add the variant (migration, model, routing, catalogue, templates, formulas, rules, frontend, assignment, audit ledger, recalc routing, packet/upload branches, export formatter, KPIs).
3. Replace fallbacks with exhaustive dispatch where you touch them.
4. Run the full suite and DB tests; dispatch `data-reviewer`.
