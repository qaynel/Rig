# Engineering standard adoption and stabilization

Owner-authorised scope, 2026-12-25. Development practice is effective now;
automated enforcement is effective only where a control is installed, tested
and executed. This milestone is not yet complete or release-ready.

## Outcome and boundaries

Establish a trustworthy green integration point for existing Rig promises,
using the supplied Engineering Standard v2.0. Scope every repair, prove the
failure on the exact baseline, repair the shared cause, update documentation
and obtain independent review. Preserve signed acceptance artifacts.
The [complete supplied reference](../../rig/corpus/standards/engineering-standard/README.md)
lives once in the canonical corpus; its templates are reference material and
are not automatically registered as a second active workflow.

In scope: the working rule; requirement applicability and control mapping;
fresh QA/rebuild reproductions; supported-environment diagnosis; bounded
repairs to safety, installation, verification and release checks; recovery of
the authoritative design; small installed-path increments using existing
routing, approval, review, traceability and evidence machinery.

Out of scope: unrelated capabilities, closing every issue, bulk merging or
deleting old branches, force-pushing, changing acceptance to make failures
disappear, and automatic production promotion. No paid model or benchmark
calls are authorised by this plan.

Parent: `origin/qa-prod` at `d17c40b6d6856a52d2d7fb5c58949658b862d1e4`.
Feature branch: `feat/engineering-standard`. Final integration target:
`qa-prod`; production follows exact-QA promotion and the owner's final merge.
The workspace's original placeholder branch is preserved.

## Specification and acceptance

| Outcome | Observable acceptance | Proof |
|---|---|---|
| Working rule | Source and installed/grafted instructions require bounded scope, meaningful tests, actual command evidence, current documentation and required independent review; they forbid weakening controls and overclaiming verification. | `node --test tests/ai-sdlc-standards.test.js`; instruction review |
| Honest evidence | Executed passing evidence is accepted; skipped, failing, comment-only, absent and borrowed-title evidence is rejected by the existing checker. | `node --test tests/ai-sdlc-standards.test.js` |
| Fresh diagnosis | Each baseline names full commit, clean tracked state, environment, command, start/end time, exit status and raw log; incomplete runs remain incomplete. Historical counts are context only. | Inspect evidence ledger and raw logs; rerun exact commands |
| Bounded repairs | Each repair has a reproduced failure, traced common cause and a regression that fails before and passes after it; callers and affected variants are covered. | Per-repair focused command, then full gate |
| Design record usable | Recover the complete original and approved amendments, or reconstruct a labelled working design under the owner's direction from surviving agreed sources. A partial chat alone is not authority; reconstruction creates no approval. | Compare cited pinned contract/source records; independently review provenance and carried-forward decisions |
| Incremental controls | Each normative requirement is classified with reason, existing rule/check, missing task and observable acceptance; reuse precedes additions. Installed checks have positive and negative proof. | [Requirement register](requirements.md) and its linked proving commands |
| Green QA integration | Full supported gate, relevant catalogue jobs and affected install/upgrade checks pass on one candidate; independent review finds no unresolved delivery defects. Ordinary feature → QA CI needs no release signature or published archive. | `npm test`; ordinary unprivileged CI and affected install tests |
| Production certification | Exact QA candidate passes health, provenance and binding review before owner-authorised publication. Real published-byte verification follows authenticated publication. | Exact-QA eligibility/health receipts; post-publication real-download clean-install |

## Statement of work

| Package | Deliverable and order | Focused proof | Owner / exclusions |
|---|---|---|---|
| Working rule | Update canonical standard and repository instructions, regenerate projections, prove installed/grafted text preserves user instructions. | `node --test tests/ai-sdlc-standards.test.js tests/projection-script.test.js` | Agent; no claim that prose enforces tool behavior |
| Baseline | Isolated exact QA and rebuild checkouts; versioned environment evidence and logs. Reproduce before repair selection. | Unmodified `npm test`; focused original failures | Agent; do not count Mac results as Ubuntu reproduction |
| Design recovery | Recover original records or reconstruct a source-linked working design from agreed surviving records under the owner's December 25 direction. | Pinned-source comparison and independent provenance review | Agent; never invent historical approval, amendments or defaults |
| Repair groups | One cause per bounded work change; code, regression and docs together. | Per-cause regression; original failing command | Agent; protected changes require owner-applied amendment |
| Tested increments | Map requirements to existing controls; add only demonstrated gaps alongside repairs. | Positive/negative and installed-path checks | Agent; no duplicate router, signer, evidence or review system |
| Integration | Review candidate; full gate and ordinary required CI; feature → QA. Production certification is a later exact-QA step. | Full gate and candidate-bound CI/review evidence | Agent prepares; production merge/authentication belongs to owner |

Do not guess the repair list from historical run totals. Add a repair task only
after fresh evidence identifies its boundary and cause. Environment capability
failures, product failures, stale frozen expectations and infrastructure outages
must remain distinct until a discriminating test connects them.

First bounded CI repair: declare Ubuntu 24.04 for the seven sandbox-dependent
validation jobs in five workflows, and invoke the existing full isolation
detector after namespace setup. The readiness command must fail on unavailable
or rejected detection, without sudo, skipped tests or weaker assertions.
This stabilizes the documented CI reference environment; it does not declare
hosted Ubuntu 26 fixed or narrow conditional Linux product support. Acceptance:
the actual workflow command refuses `RIG_SANDBOX_DISABLE=1`, passes only after
real isolation proof, and the hosted reference runner completes unchanged
checks. Prove: `node --test tests/ci-sandbox-readiness.test.js` plus hosted CI.

## Technical approach

Reuse `rig/corpus/standards/ai-sdlc.md` as the installed working rule and
`rig/corpus/rules/repo-instructions.md` as the source of repository projections.
`rig/manifest.json` already copies the standards tree. The existing
`standardsGraft` and managed-section writer preserve unmanaged instructions;
`verifyTestEvidence` executes exact proving tests. Extend those seams only
where a reproduced gap requires it. Do not install a second set of generic
reviewers, approval stores, hooks or status records.

Keep original baselines read-only and code changes on bounded work branches
from this feature branch. Compare like environments before attributing failure
to code. No full-gate suppression, skip, weakened assertion, new blanket waiver
or changed protected package script is part of this plan. New acceptance
behavior that needs a signed-oracle change gets an amendment packet and a
human signature before implementation; agents never edit or sign the frozen
set. Existing-contract repairs preserve that set.

The supplied standard's local-only kit rule is adapted: Rig's canonical corpus
and its repository projections are product source and remain tracked. Secrets,
machine configuration and temporary evidence stay local. Generic cloud, UI,
SQL and tenant examples do not create those systems in Rig. Production uses
the existing automated exact-QA health and clean-install policy rather than a
new outside-repository manual install gate.

## Task list

- [ ] Publish the working rule through the canonical standard and projections.
  Accept: installed/grafted instructions retain user text and the new practice.
  Prove: `node --test tests/ai-sdlc-standards.test.js tests/projection-script.test.js`.
- [ ] Finish atomic requirement mapping.
  Accept: each normative requirement has a classification, reason, rule/check,
  missing task and observable proof; no chapter summary counts as atomic coverage.
  Prove: independent review of `requirements.md` against supplied standard v2.0.
- [ ] Record fresh QA and rebuild baselines.
  Accept: exact commits, environments, actual commands, exits and logs are retained;
  unavailable infrastructure is explicit and no historical count is reused as a diagnosis.
  Prove: unmodified `npm test` in each isolated baseline; original failing commands.
- [ ] Restore a usable rebuild design record before dependent changes.
  Accept: complete original plus approved deltas, or clearly labelled reconstruction
  from surviving agreed records under the owner's direction, with independent review.
  Prove: source comparison and provenance review; no invented approval or changed contract.
- [ ] Diagnose and repair each confirmed shared cause in a separate bounded change.
  Accept: regression red before, green after; shared callers/variants and docs updated.
  Prove: original reproduction and focused per-cause command recorded with the task.
- [ ] Add each missing standard control with the relevant repair or feature.
  Accept: existing machinery reused; installed check passes valid input and rejects violations.
  Prove: per-control positive/negative proving tests, then installed-path check.
- [ ] Obtain independent verifier and harness/security review as applicable.
  Accept: actual reruns and findings recorded; remediation evidence renewed.
  Prove: read-only reviewer report tied to the final diff and command outputs.
- [ ] Verify QA integration candidate.
  Accept: supported full gate, ordinary required CI and affected install checks green on final bytes;
  no release signature or future published-byte evidence is required for feature → QA.
  Prove: `npm test` plus ordinary candidate CI and focused install results.
- [ ] Prepare QA integration and production handoff.
  Accept: no failing required checks; reviewed feature → QA; subsequent exact-QA health,
  provenance and binding review packet; owner-only signing/publication/production steps
  prepared, never represented as completed. Published-byte verification follows publication.
  Prove: ordinary CI/review for QA, exact-QA certification receipts before publication,
  and real-download results after publication.

## Branch closeout after this milestone

Forward-merge stabilized QA into continuing branches; update rebuild parent
before its child. Resolve and retest each branch independently. The Wave 1 path
remains child → rebuild parent → QA → prod. Reconcile contribution standards
with this rule before merging the contribution branch. Retire already-integrated
branches only after checking post-merge commits, residual diffs and local work,
including ignored design/wiki files. Squash ancestry alone cannot prove absence
of unmerged work. This plan does not authorise bulk branch cleanup now.

## Status and evidence

See [the execution ledger](status.md). All boxes stay open until their stated
proof runs and passes. Preparation, passing focused checks and a documented
failure are useful progress; none is a completed stabilization milestone.
