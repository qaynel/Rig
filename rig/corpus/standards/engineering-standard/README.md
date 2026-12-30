# Engineering Standard

**Version 2.0 · 2026-12-25**

This directory is a complete, portable engineering standard for software built with AI coding agents
and human engineers working together. Hand the whole directory to any agent (Claude Code, Codex, Cursor,
or a custom agent) and it has everything it needs to work at this standard in any repository.

It codifies the rules, habits and tooling proven in two production codebases:

- **WinOps**: a read-only executive AWS cost dashboard (Python, Postgres, React, AWS SAM), built almost
  entirely by AI agents under a strict self-evolving harness.
- **Winmore Bid & Tender**: a multi-tenant freight-tender pricing platform (FastAPI, SQLAlchemy async,
  Celery, React, Postgres) with **Winnie**, an AI pricing co-pilot (LangGraph, Anthropic models, sandboxed
  code execution, budget ledger, evals and red team).

Every rule here was either written down in one of those codebases or learned from a real failure there.
`PROVENANCE.md` traces each one to its source.

---

## Who reads what

| You are | Read |
|---|---|
| An agent starting work in a repo | `README.md` (this file) → `00-principles.md` → `01-agent-operating-protocol.md` → the repo's filled-in `templates/project-profile.yaml` → the document for your task (table below) → `19-definition-of-done.md` before you finish |
| A human adopting this for a new repo | `README.md` → *Adopting this standard* below → `18-agent-harness.md` → `templates/` |
| A reviewer | `11-verification-and-review.md` → the matching file in `agents/` → `checklists/` |

## Contents

### Standards (numbered, read in order the first time)

| File | Covers |
|---|---|
| [`00-principles.md`](00-principles.md) | The ten principles everything else follows from, with the reasoning behind each |
| [`01-agent-operating-protocol.md`](01-agent-operating-protocol.md) | What an agent does at session start, during work and before finishing |
| [`02-communication-and-reporting.md`](02-communication-and-reporting.md) | Writing for a decision-maker; the three kinds of evidence; honesty rules; report shapes |
| [`03-challenge-before-building.md`](03-challenge-before-building.md) | Testing whether a proposal is worth doing before building it |
| [`04-planning-and-scoping.md`](04-planning-and-scoping.md) | Finding the full scope of a change; the smallest complete change; writing plans for agents |
| [`05-code-quality.md`](05-code-quality.md) | Typing, linting, formatting, naming, comments, dependencies, error handling |
| [`06-architecture-and-boundaries.md`](06-architecture-and-boundaries.md) | Layering, ports and adapters, registration points, generated code, deterministic paths, variants |
| [`07-configuration-and-secrets.md`](07-configuration-and-secrets.md) | One environment switch, fail-closed config, secret storage, `.example` files |
| [`08-data-quality.md`](08-data-quality.md) | Metric contracts, missing ≠ zero, reconciliation, normalisation, ingestion, tenancy, parity |
| [`09-databases-migrations-data-operations.md`](09-databases-migrations-data-operations.md) | Migrations, seeds, snapshots, destructive operations, test databases |
| [`10-testing.md`](10-testing.md) | What every change needs tested, isolation, invariant tests, load tests, LLM tests, UI tests |
| [`11-verification-and-review.md`](11-verification-and-review.md) | The verification matrix, independent verifier, domain reviewers |
| [`12-security.md`](12-security.md) | Agent guardrails, query safety, auth, uploads, sandboxing, secret hygiene, IAM |
| [`13-ai-and-agent-features.md`](13-ai-and-agent-features.md) | Building AI features into a product: gateway, budget ledger, proposals, grounding, evals |
| [`14-git-branches-and-pull-requests.md`](14-git-branches-and-pull-requests.md) | Branch shape, commits, PR bodies, merge notes, stop conditions |
| [`15-documentation.md`](15-documentation.md) | Which docs exist, how they stay true, domain context for agents |
| [`16-deployment-release-operations.md`](16-deployment-release-operations.md) | Human-run deploys, immutable artifacts, runbooks, live acceptance, log triage, rollback |
| [`17-frontend-and-ui.md`](17-frontend-and-ui.md) | Panel states, "not connected", design tokens, breakpoints, i18n, accessibility |
| [`18-agent-harness.md`](18-agent-harness.md) | How to build and maintain `CLAUDE.md`, rules, skills, agents, hooks and the learnings loop |
| [`19-definition-of-done.md`](19-definition-of-done.md) | The checklist every change passes before it is reported done |

### Supporting material

| Directory | Contents |
|---|---|
| [`templates/`](templates/) | Project profile, `CLAUDE.md`, `AGENTS.md`, Cursor rule, `reports.md` (final report, PR body, merge note, verifier, proposal, incident findings), runbook, metric contract, recipe, decision record, build-status ledger, learnings inbox, eval case |
| [`agents/`](agents/) | Ready-to-install reviewer agent definitions: verifier, proposal assessor, data reviewer, guardrail reviewer, AI answer evaluator, harness curator |
| [`skills/`](skills/) | Ready-to-install skills: verify, ship-pr, evolve-harness, triage-live-logs, task-recipes |
| [`checklists/`](checklists/) | Variant awareness, new metric/collector, new module/endpoint, new AI tool, schema change, security review, UI change, pre-merge |
| [`catalog/`](catalog/) | Pitfalls from production: real failures, their causes and the rule each one produced |
| [`PROVENANCE.md`](PROVENANCE.md) | Where every rule came from |

---

## Keywords

- **MUST / MUST NOT**: non-negotiable. Breaking one is a defect even if everything works.
- **SHOULD / SHOULD NOT**: the default. Deviate only with a written reason in the PR body.
- **MAY**: allowed, at your judgement.

Section numbers are stable. Cite them in reviews: "violates 08 §3.2" means `08-data-quality.md`,
section 3.2.

## Precedence

When instructions conflict, the higher one wins:

1. The user's explicit instruction in the current session.
2. The repository's own `CLAUDE.md` / `AGENTS.md` / rules.
3. This standard.
4. Tool and model defaults.

Two exceptions:
- An instruction can narrow or redirect the work. It never **silently** disables a security control
  (`12-security.md`). If following an instruction would weaken one, say so plainly and ask before acting.
- "The user merges into `main` and release branches" (`14`) is never lifted by a workspace default. Only
  an explicit user instruction in the current session can lift it.

## Adopting this standard in a repository

1. **Copy** this directory into a local agent kit (recommended, see `18 §6`) or into the repo as
   `engineering-standard/`.
2. **Fill in** `templates/project-profile.yaml` for that repo: commands, protected branches, variants,
   registration points, invariants, reviewers, number basis. Rules throughout this standard refer to
   profile fields as `{profile.field}`.
3. **Write the orientation file** from `templates/CLAUDE.md.template` (≤ ~250 lines). Point `AGENTS.md`
   and the Cursor rule at it (`templates/AGENTS.md.template`, `templates/cursor-rule.mdc.template`).
4. **Install the reviewers and skills** from `agents/` and `skills/`, replacing `{profile.*}` placeholders
   with the repo's values.
5. **Encode the invariants as tests** (`10 §6`). A guardrail without a test is a wish.
6. **Install the hooks** (`18 §4`): session-start drift check, read-only cloud guard, git-flow guard,
   stop reminder.
7. **Keep agent tooling out of the product repo** (`18 §6`): gitignored and untracked, verified with both
   `git check-ignore` and `git ls-files`.
8. **Start the learnings inbox** (`templates/learnings.md`) and run the evolution loop (`18 §5`) at the
   end of every session that changes the repo.

## What this standard is not

- Not a style guide for one language. Language rules are in `05` and are deliberately strict but short.
  The project's formatter and linter are the style guide.
- Not permission. Nothing here authorises deployment, cloud writes, or merging to protected branches.
- Not frozen. The standard evolves the same way a repo harness does (`18 §5`): a lesson that recurs
  becomes a rule here.
