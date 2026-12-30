---
name: verify
description: Use before claiming any change is done, fixed, or passing — gives the area-to-command matrix for this repo and the evidence report format. Also use when re-checking another agent's claimed result.
---

# Verify a change

Evidence before claims. Run the commands for every area your diff touches, read the output, and report it
in the format at the bottom. If a command cannot run (missing environment, no Docker, no cloud access), say
so — never substitute a guess.

## 0. Establish the diff

```bash
git status --short
git diff --stat origin/<base>...HEAD      # committed work (use your PR's base)
git diff --stat                           # uncommitted work
```

Map every changed path to a row in §2. A change that touches no row (for example a new top-level
directory) needs a justification in the report, and a new row via `evolve-harness`.

## 1. Always

```bash
{profile.commands.fast_check}     # format check, lint, types, invariant tests, core suites
{profile.commands.full_suite}     # FULL suite; required for any code change (the fast check is a subset)
{profile.commands.secret_scan}
```

Frontend changes also need `{profile.commands.frontend_suite}`.
Environment missing → `{profile.commands.install}` first.

## 2. Area matrix

Replace these rows with the repo's real paths and commands. Keep one row per area.

| Changed path | Also run | Also check by reading |
|---|---|---|
| `<query compiler / allowlist>` | `<compiler + no-raw-SQL tests>` | New columns are in the allowlist *and* in the live data flavour |
| `<AI tools / services>` | `<agent suite>` | Tool docstrings match the prompt's routing; no mutating verbs |
| `<system prompt>` | `<prompt tests>` | Dispatch `ai-answer-evaluator`; every tool/column named exists |
| `<adapters>` | `<adapter + contract suites>` | Fixture and real adapters return the same shapes and semantics |
| `<deterministic API>` | `<API, contract, AI-free, reconciliation-wired tests>` | One basis; parts reconcile. Restart the local server and `curl` the route — pytest does not prove the running process loaded the new code |
| `<auth / security>` | `<handler auth, auth-order, secret-separation tests>` | Origin check precedes auth; no fail-open path |
| `<IaC / IAM>` | `{profile.commands.arch_tests}` | Dispatch `guardrail-reviewer` |
| `<frontend>` | typecheck + unit tests | For visual changes, run the app, measure overflow at the breakpoint set, screenshot |
| `docs/architecture.md`, `<manifest>` | `<conformance test>` | Register and manifest changed together |
| Other `docs/` | — | Every relative link and `path:line` reference resolves |
| `Makefile`, CI, `scripts/` | Run the changed target or script once | — |
| `<migrations / DB code>` | `{profile.commands.db_tests}` (or the no-Docker fallback below) | ORM types match DB; migration idempotent; tests not skipped |
| `<harness>` | `{profile.kit.tests}`; `{profile.kit.drift_check}` | Dispatch `harness-curator`; nothing from the kit staged in the product repo |
| `.gitignore`, repo hygiene | `<repo-hygiene test>` | Non-product files stay local |

Area rows add to §1; they never replace it. A bug fix needs a test that fails without the fix.

### Postgres fallback when Docker is unavailable

```bash
mkdir -p .context/tmp/pgtest
initdb -D .context/tmp/pgtest/data -U "$(id -un)" -A trust
pg_ctl -D .context/tmp/pgtest/data -l .context/tmp/pgtest/server.log -o "-h 127.0.0.1 -p 55432" start
createdb -h 127.0.0.1 -p 55432 -U "$(id -un)" app_test
PG_TEST_DSN="postgresql://$(id -un)@127.0.0.1:55432/app_test" {profile.commands.full_suite}
pg_ctl -D .context/tmp/pgtest/data stop
```

Choose another loopback port if busy. If the binaries are unavailable too, report database tests as not
exercised.

## 3. Re-read the diff

Read `git diff` top to bottom against: the user's request (anything extra? anything missing?), the
guardrails in `CLAUDE.md`, and stale docs (did a behaviour change leave a doc, docstring or test name
describing the old behaviour?).

## 4. Independent check

For anything beyond a one-line fix, dispatch the `verifier` agent with the claim, the diff range and the
commands you ran. Dispatch `data-reviewer` for number semantics and `guardrail-reviewer` for
security/IAM/boundaries. Fix or explicitly accept each finding.

## Report format

```
Verified
- <claim> — <command> → <result, e.g. "214 passed">
Not verified
- <claim> — <why: needs live environment / Docker / human>
Evidence type: code | local run | live
Reviewer findings: <addressed / accepted with reason / none>
```
