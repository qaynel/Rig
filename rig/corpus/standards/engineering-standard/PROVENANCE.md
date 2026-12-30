# Provenance

Where each part of this standard came from. Paths are relative to each source repository as of
2026-12-25. "WinOps" is the AWS cost dashboard and its local agent kit; "B&T" is Winmore Bid & Tender
(including the Winnie co-pilot under `apps/winnie/`).

| Standard | WinOps sources | B&T sources |
|---|---|---|
| `00-principles.md` | `CLAUDE.md` (*How to work here*, *Guardrails*); `rules/engineering-policy.md` | `CLAUDE.md` (*Docs and their reliability*); `ARCHITECTURE.md` §14 |
| `01-agent-operating-protocol.md` | `CLAUDE.md` (*Start here*, *Re-verify before you report*); `.claude/skills/verify/SKILL.md`; `.claude/learnings.md` | `docs/ai-harness/README.md` (*How to use effectively*) |
| `02-communication-and-reporting.md` | `CLAUDE.md` (*Communicate for a decision-maker*, *Separate the three kinds of evidence*); `rules/engineering-policy.md` (*Explain decisions plainly*) | — |
| `03-challenge-before-building.md` | `rules/engineering-policy.md` (*Challenge before building*); `.claude/agents/proposal-assessor.md` | `apps/winnie/pyproject.toml` (pins through evals) |
| `04-planning-and-scoping.md` | `rules/implementation-policy.md` (*Plans handed to agents*); `CLAUDE.md` task router | `ARCHITECTURE.md` §14 (decisions table); `apps/winnie/BUILD_STATUS.md` |
| `05-code-quality.md` | `Makefile` (`check`); `docs/guides/development.md` (*Validation*) | `apps/api/pyproject.toml` (ruff, mypy strict, commented deps, licenses, pins); `apps/winnie/pyproject.toml`; `apps/web/tsconfig.json`; `ARCHITECTURE.md` §10.5, §14 |
| `06-architecture-and-boundaries.md` | `docs/reference/agent-runtime.md` (*Layers*); `CLAUDE.md` (*Guardrails*); `tests/architecture/` | `CLAUDE.md` (*Backend architecture*); `ARCHITECTURE.md` §3.1, §8; `docs/ai-harness/architecturecontext.md`; `docs/ai-harness/agentskills.md` (Skills 2, 11) |
| `07-configuration-and-secrets.md` | `shared/runtime_settings.py`; `docs/reference/configuration.md`; task-recipes R3 | `apps/winnie/ARCHITECTURE.md` §3, §5; `apps/winnie/README.md`; `Makefile` (Keychain) |
| `08-data-quality.md` | `docs/architecture.md` (*Cost Basis and Reconciliation*); `docs/reference/data-model.md`; `rules/engineering-policy.md` (*Build by product and source*); `.claude/agents/finops-reviewer.md` | `ARCHITECTURE.md` §7, §10.2, §10.4, §14; `docs/ai-harness/agentskills.md` (Skills 1, 5, 6, 7); `DEPLOY_0004_DATA_QUALITY.md`; `apps/winnie/evals/run.py` |
| `09-databases-migrations-data-operations.md` | `docs/reference/data-model.md` (*Snapshot consistency*); task-recipes R10; `.claude/learnings.md` | `CLAUDE.md` (*Migrations*, *Test database caveat*); `agentskills.md` Skill 10; `DEPLOY_0004_DATA_QUALITY.md`; `ARCHITECTURE.md` §10.5; `apps/winnie/BUILD_STATUS.md` (simulate) |
| `10-testing.md` | `rules/engineering-policy.md` (*Nothing is verified…*, *Make each feature reviewable*); `.claude/agents/guardrail-reviewer.md`; `.claude/learnings.md` | `apps/winnie/tests/` (fakes, grounding, refusal); `apps/winnie/evals/` (cases, adversarial, red team); `Makefile` (winnie-test vs evals) |
| `11-verification-and-review.md` | `.claude/skills/verify/SKILL.md`; `.claude/agents/verifier.md`, `finops-reviewer.md`, `guardrail-reviewer.md`, `chat-evaluator.md`, `harness-curator.md` | `apps/winnie/BUILD_STATUS.md` (*Hardening*) |
| `12-security.md` | `docs/reference/security.md`; `docs/architecture.md` (*Authentication & Security*, *IAM Roles*); `.claude/hooks/guard_aws_readonly.py`, `guard_git_flow.py`; `scripts/secret_scan.py` | `apps/winnie/ARCHITECTURE.md` §1d, §2, §3; `ARCHITECTURE.md` §10 |
| `13-ai-and-agent-features.md` | `docs/product.md` (*Product rules*, *Outside v1*); `docs/reference/agent-runtime.md`; `.claude/agents/chat-evaluator.md` | `apps/winnie/README.md`; `apps/winnie/ARCHITECTURE.md` §2–8; `apps/winnie/BUILD_STATUS.md` |
| `14-git-branches-and-pull-requests.md` | `rules/implementation-policy.md`; `.claude/skills/ship-pr/SKILL.md`; `.claude/hooks/guard_git_flow.py` | — |
| `15-documentation.md` | `CLAUDE.md` (code wins); `docs/architecture.md` (*Conformance and Gap Register*); `docs/reference/conformance.yaml`; `docs/product.md` | `docs/ai-harness/` (README, domain, architecture, skills); `DEPLOY_*.md`; `ARCHITECTURE.md` §14 |
| `16-deployment-release-operations.md` | `docs/deployment.md`; `docs/architecture.md` (*Release and Delivery*); `.claude/skills/triage-live-logs/SKILL.md` | `ARCHITECTURE.md` §12.3; `apps/winnie/ARCHITECTURE.md` §8; `apps/winnie/deploy/DEPLOY.md` |
| `17-frontend-and-ui.md` | `docs/product.md` (*Target experience*); task-recipes R4, R8; `.claude/learnings.md` (layout) | `CLAUDE.md` (*i18n*, *Frontend architecture*); `ARCHITECTURE.md` §4, §10.5 |
| `18-agent-harness.md` | `CLAUDE.md` (*Harness*); `.claude/skills/evolve-harness/SKILL.md`; `.claude/hooks/harness_check.py`; `.claude/settings.json`; `.claude/agents/harness-curator.md`; task-recipes R7, R12 | `docs/ai-harness/README.md` (multi-tool setup) |
| `19-definition-of-done.md` | All of the above | All of the above |
| `agents/` | `.claude/agents/*.md` (generalised; `finops-reviewer` → `data-reviewer`, `chat-evaluator` → `ai-answer-evaluator`) | `apps/winnie/evals/` (adversarial expectations) |
| `skills/` | `.claude/skills/{verify,ship-pr,evolve-harness,triage-live-logs,task-recipes}/SKILL.md` (generalised) | `docs/ai-harness/agentskills.md` (recipes R9–R12) |
| `checklists/` | `.claude/agents/guardrail-reviewer.md`; `rules/engineering-policy.md` | `docs/ai-harness/agentskills.md` Skill 11; `apps/winnie/BUILD_STATUS.md` |
| `catalog/pitfalls-from-production.md` | `.claude/learnings.md` | `docs/ai-harness/agentskills.md` (pitfalls, known fixed bugs); `DEPLOY_0004_DATA_QUALITY.md`; `apps/winnie/BUILD_STATUS.md` |

## What was generalised

- Product-specific values (dollar caps, the one-cent tolerance, `NetUnblendedCost`, transport modes) appear
  as **examples** or as `{profile.*}` fields, not as universal rules.
- People's names from runbooks are replaced by roles ("the data owner").
- No account IDs, ARNs, emails or secrets were copied.

## What was added beyond the sources

Small, clearly general practices implied by the sources but not written in them verbatim:
- expand → migrate → contract for destructive schema changes (`09 §1.2`);
- exhaustive dispatch over fallbacks (`06 §6.2`);
- `Decimal`/minor units for money (`05 §2.1`);
- accessibility basics (`17 §7`).
