# 19 · Definition of Done

A change is done when every applicable box is ticked **with evidence**. Copy this list into your notes,
tick it as you go, and put the evidence in the PR and the final report. A box you cannot tick is listed
under *Not verified* with the reason; it is never ticked on assumption.

---

## Before building
- [ ] Task routed (`01 §1.4`); recipe followed if one exists.
- [ ] If the task was a suggestion: assessed (`03`), verdict recorded, or the user explicitly instructed the
      work after hearing it.
- [ ] Base branch state known (fast check green or red before your change).

## Scope
- [ ] Every caller, indirect reference, test, fixture, config entry, public contract and doc that depends
      on the changed behaviour is updated (`04 §1`).
- [ ] Every registration point touched (`06 §3`).
- [ ] Every variant checked (`06 §6`, `checklists/variant-awareness.md`).
- [ ] Second code paths for the same data checked (`08 §4.5`).
- [ ] Nothing extra: no speculative options, abstractions or unrelated edits (`04 §2`). What was skipped is
      named in the report.

## Code
- [ ] Types, lint and format clean through the project's tools (`05`).
- [ ] No new suppressions, or each one names its rule and reason.
- [ ] New dependencies justified, licensed, and pinned appropriately (`05 §6`).
- [ ] Errors fail closed; nothing swallowed; users see a reference id (`05 §7`).
- [ ] Known limits labelled `# shortcut: <limit>, <when to upgrade>`.

## Configuration and secrets
- [ ] New settings resolved in the settings module, validated, documented, in `.env.example` (`07`).
- [ ] Production refuses bad/missing/default values; tests prove it.
- [ ] No secrets or real identifiers in committable files; secret scan clean (`12 §8`).

## Data
- [ ] New or changed metrics have a contract (`08 §1`).
- [ ] Missing ≠ zero; unknowns retained and labelled (`08 §2`).
- [ ] Parts reconcile to totals; gate wired; partial lists labelled (`08 §3`).
- [ ] Estimates separate from actuals (`08 §3.4`).
- [ ] Tenant scoping from the authenticated identity (`08 §6.1`).

## Database
- [ ] Migrations additive and idempotent; ORM types match DB types (`09 §1`).
- [ ] Seeds idempotent (`09 §2`).
- [ ] Destructive operations have a dry-run, a runbook and a human executor (`09 §4`).
- [ ] Real-engine DB tests ran (not skipped) if schema or DB reads changed (`09 §6`).

## Tests
- [ ] Bug fix has a test that fails without the fix (`10 §2.1`).
- [ ] Feature has happy-path and failure-case tests from the `10 §2.2` table.
- [ ] Each relied-on test would fail if the change were reverted (`10 §2.3`).
- [ ] Env vars monkeypatched; no live systems touched (`10 §3`).
- [ ] New guardrails encoded as architecture tests (`10 §6`).
- [ ] AI changes: offline tests pass; evals run on the testing line if prompt/tools/model changed (`10 §8`).

## Verification
- [ ] Fast check ran this session → result line quoted.
- [ ] Full suite ran this session → result line quoted.
- [ ] Frontend suite ran, if frontend changed.
- [ ] Every verify-matrix row for touched paths ran (`11 §1`).
- [ ] Changed services restarted and the changed route `curl`ed (`10 §11`).
- [ ] UI changes measured at the breakpoint set and screenshotted (`17 §5`).
- [ ] Diff re-read for scope creep, weakened guardrails and stale docs.
- [ ] Independent verifier dispatched for non-trivial work; findings fixed or accepted with reason (`11 §2`).
- [ ] Domain reviewer(s) dispatched where required (`11 §3`).

## Documentation
- [ ] Docs, docstrings and test names describing old behaviour updated (`15 §2`).
- [ ] Machine-checked registers changed together (`15 §3`).
- [ ] Links and `path:line` references resolve.

## Shipping
- [ ] Work branch from the updated feature branch; one green behaviour-and-test commit (`14 §2`).
- [ ] PR body: What / Why / Evidence / Not verified (`14 §3.2`).
- [ ] Merge note posted before merging, including *Automated checks* (`14 §4`).
- [ ] No failing check; "no checks reported" explained.
- [ ] Merged with a merge commit; branch deleted; PRs to `main`/release left for the user.

## Reporting and harness
- [ ] Final report in the `templates/reports.md` shape: outcome first, verified with commands, **not
      verified** with reasons, risk/rollback, the one decision needed (`02 §4.1`).
- [ ] Harness evolved: drift fixed, coverage added, lessons recorded/graduated, recipes updated, kit
      committed, marked evolved (`18 §5`).
