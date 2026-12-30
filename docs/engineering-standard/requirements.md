# Requirement and control register

Source: owner-supplied Engineering Standard v2.0, 2026-12-25, preserved at
`rig/corpus/standards/engineering-standard/`. Source references below use its stable document
numbers and sections. This is the first adoption increment, not a certification
that every normative statement in all twenty source documents is implemented.
The remaining atomic expansion is an open milestone task. Duplicate principles
and definition-of-done items point to their behavioral owner rather than creating
duplicate mechanisms. No row's presence proves its check ran.

Classification describes applicability, not completion. **Applicable** means
the rule applies directly. **Adapted** names Rig's equivalent or conditional
scope. **Inapplicable** means there is no current corresponding Rig system,
with the re-entry condition stated. A planned host capability does not become
an existing core promise merely because the generic standard describes it.

## Current control command keys

Every command is run from the repository root. These are proving candidates;
consult the execution ledger for actual results and environments. A command
proves only its own assertions, never an entire chapter's compliance.

| Key | Existing rule / runnable check |
|---|---|
| RULE | `rig/corpus/standards/ai-sdlc.md`; `node --test tests/ai-sdlc-standards.test.js` (graft and executed-evidence checks; not semantic review or a tool boundary) |
| PROJECTION | `rig/corpus/rules/repo-instructions.md`; `node scripts/check-rule-copies.js`; `node --test tests/projection-script.test.js` |
| SCOPE | `rig/corpus/standards/delivery-sop.md`, debugging and implementation skills; independent scope/diff review (no complete automatic scope checker) |
| TRACE | `rig/catalog/baseline/check-traceability.js`; `node --test tests/traceability-invariant.test.js` |
| ORACLE | Frozen manifests under `wiki/gate1/`; `node scripts/check-advanced-spec.js` (existing signature and file-integrity implementation; never a test-strength claim) |
| SECRETS | `npm run test:secrets` |
| EVIDENCE | `node --test tests/ai-sdlc-standards.test.js tests/scoped-evidence.test.js tests/lint-grade-replay.test.js` |
| SANDBOX | `node --test tests/task-filesystem-sandbox.test.js` on a supported sandbox environment |
| COHERENCE | `node --test tests/coherence.test.js tests/ticket-traceability.test.js` |
| CI | `node --test tests/advanced-ci-floor.test.js tests/remediation-ci-merge.test.js tests/remediation-ci-privacy.test.js` |
| DOCS | `node scripts/check-wiki-index.js`; `node scripts/check-wiki-budget.js`; independent semantic/link review |
| INSTALL | `node --test tests/rig-bootstrap.test.js tests/rig-mcp-bootstrap.test.js` |
| RELEASE | `rig/corpus/standards/change-management.md`; `node scripts/clean-install-e2e.js --sha <exact-candidate> --out <evidence-file>`; exact-QA health/eligibility workflows |
| FULL | `npm test` (focused checks never substitute for this gate) |

## First increment: development and evidence rules

| ID / source | Requirement and classification, with reason | Existing coverage | Specific missing work | Observable acceptance |
|---|---|---|---|---|
| ES-01 / 00§1, 15§2 | Applicable: documentation describes current behavior. | DOCS; rule requires same-change updates. | Recover authoritative rebuild design; verify semantic docs during each repair. | Changing supported behavior also updates its user/configuration documentation; stale claims fail review. |
| ES-02 / 00§2, 02§2–3 | Applicable: claims use actual evidence. | RULE, EVIDENCE. | Retain exact baseline identities, commands, outputs and incomplete states. | A skipped, failing, missing or borrowed-title test cannot be reported as executed passing evidence. |
| ES-03 / 00§3, 03 | Applicable: assess suggestions before building. | Router and grilling; SCOPE. | Keep explicit owner-authorised work distinct from unapproved suggestions. | A speculative addition is rejected or reduced with evidence; approved work proceeds without repeated permission. |
| ES-04 / 00§4, 04§1 | Applicable: declare affected scope. | SCOPE. | Record callers/configuration/registrations/variants before each shared repair. | Review can trace every changed shared seam to affected callers and checks; unrelated features are absent. |
| ES-05 / 00§4, 04§2 | Applicable: smallest complete solution. | Implementation skill; SCOPE. | Review each repair for deletion/reuse before additions. | One common cause is repaired at its shared seam, without a parallel implementation. |
| ES-06 / 00§5, 05§7.1 | Applicable: safety/configuration fails closed. | Existing policy and sandbox checks; SANDBOX. | Freshly diagnose failing safety paths before selecting fixes. | Missing authorisation or isolation capability denies an unsafe action and explains the gap. |
| ES-07 / 00§6, 08§2 | Adapted: unknown verification is not a pass; Rig is not a financial dashboard. | RULE, EVIDENCE. | Preserve unrun/unavailable states in each report. | An unavailable check is labelled unverified rather than zero failures or green. |
| ES-08 / 00§7, 08§3 | Adapted: evidence totals use one basis; financial units are not invented for Rig. | Test-runner summaries and candidate receipts. | Compare failure counts only on the same suite, commit and environment. | Reported pass/fail/skip totals reconcile to the collected run and identify its candidate. |
| ES-09 / 00§8, 12§1 | Adapted: least privilege through existing approval modes and release policy. | Existing policy/sign-off machinery; CI. | Review repairs for retained approval and token boundaries. | An ordinary development CI run needs no release signature or write-scoped token. |
| ES-10 / 00§9, 12§10 | Applicable: never weaken controls to get green. | ORACLE, required CI, independent review. | Fix actual causes; prepare owner amendment only for proven oracle defects. | A repair diff does not disable checks, widen permissions or weaken assertions. |
| ES-11 / 01§1 | Adapted: startup reads Rig's primer/router and prepares the existing toolchain. | PROJECTION, INSTALL. | Keep setup commands and environment requirements current. | Fresh checkout reaches the documented check commands, or gives an explicit missing prerequisite. |
| ES-12 / 01§2.2 | Applicable: distinguish base failures from introduced regressions. | Debugging skill; FULL. | Finish fresh exact-commit QA/rebuild baselines. | Original source is unchanged in baseline checkouts; diagnosis cites a new run and original failure. |
| ES-13 / 01§2.3–2.4, 02§1.6 | Applicable: separate implementation, plan, local and live evidence. | RULE, existing report conventions. | Populate the milestone ledger from finished commands. | The final report names failures, skips and unrun checks without a completion claim. |
| ES-14 / 01§2.5, 14§6 | Applicable: preserve shared state. | Branch/worktree practice and scoped cleanup; EVIDENCE. | Check residual commits and local/ignored files before downstream retirement. | Working branches and ignored design records survive baseline setup and later branch cleanup. |
| ES-15 / 01§3, 11§2 | Applicable: independent verification for nontrivial work. | Existing review skill and review process. | Obtain read-only fresh-context review with actual reruns. | A different reviewer reports its own commands, findings and unverified limits for the actual diff. |
| ES-16 / 02§1, §4–5 | Applicable: concrete, concise communication. | Existing communication rule. | Review scope and final report for actionable decisions. | The owner sees outcome, evidence, remaining limits and only unresolved decisions. |
| ES-17 / 04§2.4 | Applicable: regression proves the shared cause. | Debugging and TDD skills. | Add one relevant regression per demonstrated repair. | The same command fails before the fix for the intended cause and passes after it. |
| ES-18 / 04§3 | Applicable: executable scope and status. | Existing delivery SOP and milestone plan. | Keep acceptance, work packages, task list and evidence aligned. | No task is ticked without its stated proving command passing in this session. |
| ES-19 / 05§1 | Adapted: use existing project tooling; no broad suppression. | Existing lint/format capability; FULL. | Reproduce tooling failures and scope any absent format/type control separately. | Bad tool configuration fails visibly; no suppression is added merely to pass. |
| ES-20 / 05§2–3 | Adapted: language-specific rules apply only to touched Python/TS surfaces. | Existing Node/Pi/MCP/Python checks. | Identify actual language/runtime scope per repair; do not claim strict typing already exists everywhere. | Touched language code runs its real checker; unavailable or absent tooling is an explicit gap. |
| ES-21 / 05§4–5, 04§2.3 | Adapted: typed trust boundaries and `rig:` shortcut comments preserve Rig conventions. | Implementation rule and independent review. | Label any deliberate heuristic with ceiling and upgrade path. | A boundary rejects malformed data; a known simplification has a documented limit. |
| ES-22 / 05§6 | Applicable: minimal, licensed, pinned dependencies. | Existing lockfiles; RELEASE audits. | Diagnose dependency/environment preparation failures without upgrading opportunistically. | Exact supported dependencies install; any upgrade is a separately justified change. |
| ES-23 / 05§7.2–7.5 | Adapted: preserve explicit errors without introducing an unused service hierarchy. | Existing validation/error paths; per-repair tests. | Trace any swallowed failure to the shared seam. | A failed critical operation does not return success or corrupt existing data. |
| ES-24 / 05§8, 10§7 | Applicable: bounded work and representative local load evidence. | Existing task limits and timeout replay; EVIDENCE. | Reproduce resource-related failures under stated limits. | A timeout remains a timeout; bounded samples do not become production-capacity claims. |
| ES-25 / 06§1, §3 | Applicable: existing architecture and registration points. | Corpus/manifest/projectors; PROJECTION, INSTALL. | Check source/projection/runtime registrations together for each relevant edit. | A real installed path receives the updated component; user-owned files remain intact. |
| ES-26 / 06§2, §4 | Adapted: test fixtures cannot masquerade as real executed evidence. | RULE, EVIDENCE. | Keep fixture success distinct from deployed/supported-system behavior. | A fixture pass cannot create a current release or live-check claim. |
| ES-27 / 06§5–6 | Adapted: cover selected modes and entrypoints, not a new per-host product model. | Shared corpus and installed/source tests. | Enumerate affected variants for each root-cause repair. | Equivalent source and installed entrypoints enforce the same promised boundary. |
| ES-28 / 07§1–2 | Adapted: validate existing settings; do not create a new environment switch. | Existing settings/policy validation. | Add malformed/unknown configuration regression at the actual setting seam when touched. | An unknown mode or invalid config fails with an actionable error. |
| ES-29 / 07§3, 12§8 | Applicable: no installed secrets or generated environment files. | SECRETS; bootstrap invariant. | Run scan on changed final bytes and inspect install output. | Repository and installed payload contain no real credentials or generated `.env` handling. |
| ES-30 / 08§4–6 | Adapted: integrity, replay and concurrent mutation apply to evidence/memory/state. | Existing evidence ownership and replay controls; EVIDENCE. | Freshly isolate state/replay failures; preserve user data in repairs. | Retry or cleanup preserves pre-existing/edited user records and refuses unsafe links. |
| ES-31 / 08§7–8 | Adapted: fixture/real-path parity and grounded claims apply to harness evidence. | Installed/source proving tests; EVIDENCE. | Never equate candidate inclusion or catalogue membership with integration proof. | Real installed execution supplies the cited result; synthetic success cannot certify integration. |
| ES-32 / 09§1–3 | Inapplicable to current core: no application SQL migration/seed service. Re-enter if introduced. | No migration control is claimed. | Retain installer/state migration requirements under ES-30/42 instead of building a database. | No SQL stack is added merely for standard adoption; any future schema change gets its own real-engine cases. |
| ES-33 / 09§4–5 | Adapted: destructive filesystem cleanup needs explicit scope and preserved data. | Existing uninstall/migration safety tests; EVIDENCE. | Include sentinel preservation tests in related repairs. | Cleanup cannot remove unrelated files; explicitly broad purge remains a distinct authorised operation. |
| ES-34 / 09§6 | Inapplicable to current core SQL tests; applicable when a real-engine DB feature is added. | No database DSN or container is required for this rule alone. | Do not silently mark absent real-engine tests as passing. | A future DB change blocks completion if its required real-engine test did not run. |
| ES-35 / 10§1, §3.4 | Applicable: fast/full/skip outcomes are distinct. | FULL; RULE. | Record full gate separately from focused suites. | A focused pass with a failed or unrun full gate cannot be reported as complete. |
| ES-36 / 10§2.1–2.4 | Applicable: test behavior and meaningful violations. | TDD and review; existing execution checker checks execution only. | Assess assertion strength independently; new controls get positive and negative examples. | Reverting the repair or injecting its fault fails the proving test for the stated reason. |
| ES-37 / 10§3.1 | Applicable: environment isolation. | Existing tests set relevant variables. | Compare isolated/fresh full runs before calling behavior flaky. | Reordering relevant tests does not change a promised outcome because of leaked environment. |
| ES-38 / 10§3.2–3.3 | Adapted: bounded collection, no live cloud/model/shared-DB operations by default; approved pinned dependency/source downloads remain explicit network prerequisites. | Root `tests/*.test.js` collection; secret-hygiene scans; existing upstream fetch verification. | Confirm added commands do not collect vendored/reference trees or make billed calls; report download failures separately. | Default tests avoid live application services and billed calls; verified dependency downloads are named rather than misreported as offline. |
| ES-39 / 10§4–6 | Applicable: real seams, contracts and guardrail regressions. | Existing invariant, install and policy suites. | Reuse guardrail seam; avoid tests that mock the behavior being proved. | Invalid input or unsafe execution is rejected through the same public boundary users invoke. |
| ES-40 / 10§8, 13§7 | Adapted: offline logic checks plus explicitly budgeted real model evaluation. | Existing separate evaluation lanes. | No paid evaluations in this milestone without an explicit scope/budget. | Offline success is labelled offline; model-uplift claims require the actual measured benchmark. |
| ES-41 / 10§9, 14§4 | Applicable: actual CI jobs and no failed merges. | CI and required workflows. | Reproduce current failures and inspect nonempty job results. | Missing jobs or a failing required job prevents an integration-ready claim. |
| ES-42 / 10§10–11 | Adapted: restart a changed served process and exercise it; UI applies only if changed. | Installed entrypoint tests; component-specific commands. | Record actual running revision when touching a long-running service. | The exercised service loads changed code; unit success alone cannot prove deployment. |
| ES-43 / 11§1, §3–4 | Applicable: path-based verification and domain review. | Existing review skill; this command register. | Map each touched area to extra checks; independent harness/security review as relevant. | Review contains actual diff, rerun summaries and unresolved risks, with no invented approval. |
| ES-44 / 12§1.2–1.3 | Adapted: hooks are best-effort; actual policy/OS/branch boundaries remain authoritative. | Existing policy/sandbox/CI machinery; SANDBOX, CI. | Report unavailable hooks and unsupported environments honestly. | A hook file for one tool is never called cross-tool enforcement; denied unsafe actions stay denied. |
| ES-45 / 12§2, §9 | Inapplicable to current core: no model-authored SQL execution or cloud IAM deployment added. Re-enter on such a feature. | Existing safety baseline remains applicable to installed projects. | Do not invent SQL compiler or IAM stack for Rig adoption. | A future such capability receives executable deny cases and least-privilege review before delivery. |
| ES-46 / 12§3–7 | Adapted: generated commands, context, paths and artifacts are untrusted. | Existing evaluator, approvals, containment and SANDBOX. | Diagnose each trust-boundary failure without silently changing authorisation modes. | Untrusted content cannot forge approval or escape the selected filesystem/network boundary. |
| ES-47 / 13§1–3 | Adapted: reuse host/model integration; no new provider gateway or billing service without need. | Existing model/provider orchestration and deterministic-first policy. | Map any future billed path to explicit budget control; current milestone makes no billed calls. | An unauthorised paid run does not start; deterministic checks do not require a provider. |
| ES-48 / 13§4–5 | Applicable: scoped tools and existing approvals. | Existing action evaluator, policy and sign-off; CI. | Preserve callable tool inventory and authorisation on each changed entrypoint. | A tool cannot reach an out-of-scope write through an alternate entrypoint. |
| ES-49 / 13§6, §9–10 | Applicable: grounded reports, provenance and controlled changes. | Existing evidence/review machinery; EVIDENCE, TRACE. | Keep command provenance and update review evidence after repairs. | An old candidate receipt or unexecuted test cannot certify current changed bytes. |
| ES-50 / 13§8, §11 | Adapted: orchestration and bounded memory use existing machinery. | Existing AI-SDLC tests and memory implementation; no new daemon. | Reproduce failing learning/replay cases before fixes; preserve the 8 KB working-view policy. | Failed runs do not lose protected history; bounded active context remains separately retrievable. |
| ES-51 / 14§1–2 | Applicable: work branches, no rename or rewritten remote history. | Existing Git practice and owner rule. | Use bounded work branches after baseline; do not push red or unrun suite. | Reviewable repair history preserves original branches; no force push or unsolicited rename occurs. |
| ES-52 / 14§3–5 | Applicable: PR/merge evidence, branch-switch preservation. | Existing change management and Conductor linking. | Prepare PRs only after green; link every created PR; preserve ignored local records. | PR identifies evidence/limits; production merge stays owner-controlled; branch switching loses no local authority. |
| ES-53 / 15§1, §3–8 | Adapted: primer, local wiki, editable design and tracked operator docs are existing authorities. | DOCS, TRACE. | Keep scope/task/evidence in sync; restore missing original instead of inventing decisions. | Cold resumption can distinguish current truth, immutable owner statements and unfinished work. |
| ES-54 / 16§1–2, §5 | Adapted: exact-QA automated health and clean-install; owner final production authorisation. | RELEASE and North stars. | Renew exact-candidate evidence after every change; reconcile prod/QA history via reviewed forward integration. | Release cannot rely on stale health or a prior candidate's download; publication does not require its own future download. |
| ES-55 / 16§3–4 | Adapted: environment-neutral distributable; no cloud stack bootstrap introduced. | Existing archive/bootstrap; INSTALL. | Include affected install/upgrade paths in release evidence. | Fresh supported install receives intended bytes without secrets or environment-specific build substitutions. |
| ES-56 / 16§6–8 | Adapted: evidence-led incident triage and reversible rollout. | Existing health reporting and change management. | Separate observations from hypotheses; prepare per-change rollback. | Report ties actual failure to exact revision; repair never enables a weaker mode just to hide failure. |
| ES-57 / 17§1–9 | Adapted conditionally: UI rules apply to an actual UI change; no new financial dashboard or design system. | Existing relevant frontend/browser tests when that surface is touched. | Inventory UI-specific requirements before such work; no UI is changed in this slice. | A later UI slice proves real loading/error/empty/accessibility/breakpoint behavior; no screenshot is invented for this change. |
| ES-58 / 18§1–3 | Adapted: central corpus, router, existing skills and projectors own instructions. | PROJECTION, RULE. | Update canonical sources and regenerate; do not install parallel generic skills. | Projection check detects drift; managed graft preserves user instructions. |
| ES-59 / 18§4 | Adapted: install hooks only for a real selected host surface with tests. | Existing hooks/policy where installed; no new hook claimed here. | Map available-but-not-integrated hooks before any addition. | A claimed integrated hook has host-consumed byte-landing and invocation evidence, including refusal cases. |
| ES-60 / 18§5, §7–8 | Adapted: keep existing wiki cadence and evidence/review learning loop. | DOCS and independent review. | Record observed surprises and maintain affected rules without bloat. | A false instruction is fixed alongside its cause; reviewer can verify the named command/path. |
| ES-61 / 18§6 | Adapted: Rig's corpus and projections are tracked product source, not an external local kit. | PROJECTION, SECRETS. | Keep machine settings, credentials, temporary evidence and ignored wiki local; retain recoverable authority separately. | Distribution includes canonical product instructions but no secrets or machine-only kit configuration. |
| ES-62 / 19 | Applicable: done requires all relevant proof, never unchecked claims. | RULE, FULL, independent review and release policy. | Complete applicable checklist items per slice; milestone remains open while blockers remain. | Full gate and required review are green on final bytes before completion/push/delivery claims. |

## Remaining mapping work

Expand conditional domain rows and compound source sections into independently
testable requirements before those surfaces are changed. Audit all source
bullets, tables and checklist entries against this register; resolve duplicates
by linking their owning row. Do not mark the milestone's atomic-mapping task
complete from this initial register. Protected-oracle changes require a
concrete amendment and the existing owner-signing process before implementing
new acceptance behavior. The source standard, not a generated row count, sets
coverage.
