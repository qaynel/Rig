# 15 · Documentation

Documentation exists for two readers: humans who run, deploy and extend the system, and agents who need
exact, current facts. Both are failed by the same thing: docs that drift from the code.

---

## 1. The canonical set

Keep few documents, each with one job:

| Document | Job | Audience |
|---|---|---|
| `README.md` | What this is, how to run it locally, where the docs are | Everyone |
| `docs/product.md` | The product contract: purpose, implemented experience, target experience, users and access, product rules, outcome, explicitly out of scope | Product, agents |
| `docs/architecture.md` | Canonical system design: paths, boundaries, data model summary, IAM, limits, gap register, technical debt | Engineers, agents |
| `docs/deployment.md` | Human-run deployment runbook (`16`) | Operators |
| `docs/reference/configuration.md` | Every setting (`07 §4`) | Engineers, operators |
| `docs/reference/data-model.md` | Tables, keys, basis, periods, consistency behaviour | Engineers, agents |
| `docs/reference/security.md` | Identity, request boundary, secrets, logs, review requirements | Reviewers |
| `docs/guides/development.md` | Install, run locally, validate, change boundaries | Engineers, agents |
| Domain context (`docs/ai-harness/` or similar) | Glossary, business logic, procedures with pitfalls (`§5`) | Agents, new engineers |
| Status (`docs/status.md`, local-only) | Where the project is now, what is broken live, what is next | Agents |

Prefer consolidating to adding. WinOps folded its agent, tools and services references into one
`agent-runtime.md`.

## 2. Truth rules

1. **Code and templates win.** A doc that disagrees with the code is the bug (`00 §1`). Trust the code for
   counts and lists.
2. **Behaviour change → doc change in the same PR.** Including docstrings, test names and the harness.
3. **Label implemented vs planned.** The product doc separates *v1 experience* (built) from *target
   experience* (planned). Never let a planned feature read as shipped.
4. **Label code evidence vs live evidence.** Architecture docs say plainly what fixture tests prove and what
   needs live evidence (WinOps: "`closed` indicates code-level coverage only. G1, G7 and G8 also require live
   evidence").
5. **State non-features.** An *Outside v1* list (no automatic remediation, no raw SQL, no arbitrary SDK
   calls, no guaranteed savings) prevents scope creep by agents.
6. **Every relative link and `path:line` resolves.** Check when you touch docs.
7. **Docs lag; say so.** If a doc is known to be stale (e.g. old module counts), the orientation file warns
   agents which docs to distrust.

## 3. Machine-checked registers

When the architecture doc keeps a register (e.g. a gap register: acceptance areas with status), keep a
**machine-readable twin** (`docs/reference/conformance.yaml`) mapping each item to the test that proves it,
and a test that checks both agree. **Change them together**: the orientation file's guardrails say so, and
the test enforces it.

## 4. What every feature documents

- Public contracts (API routes, request/response shapes, error behaviour).
- Setup and configuration (new env vars → configuration reference and `.env.example`).
- Error behaviour (what the user sees, what is logged).
- Test commands (how to run the tests for this area).
- Source assumptions and metric definitions (`08 §1`), updated with the behaviour.

## 5. Domain context for agents

Agents work faster and make fewer domain errors with three short context documents:

### 5.1 Domain context
- What the product does, in business terms.
- Core concepts with definitions (Tender, Lane, Round, Template, Segment, Assignment, …).
- Business logic per variant (e.g. pricing logic per transport mode: units, formulas, tiers).
- Key tables and what they hold.
- The single source of truth for fields/metadata (e.g. a master field catalogue) and how to query it.

### 5.2 Architecture context
- Technology stack and repository layout.
- The layering pattern and its rules.
- End-to-end request flows (e.g. "file upload to priced lanes" in 14 numbered steps).
- Execution models (how the formula engine runs).
- Routing tables (mode → repository), resolution chains (template → consumers).
- Key architectural decisions with rationale.

### 5.3 Agent skills (procedures)
Step-by-step procedures for common tasks, each with:
- **When** to use it.
- **Steps**, with exact file paths, in order.
- **Pitfalls** from production experience.
- A **known bugs that were fixed** list where relevant, so agents recognise the pattern.

Bid & Tender's set: add a field to a mode; add a transport mode (nine layers); add a formula; add a
business rule (with operator semantics: "the engine fires a violation when the condition is TRUE"); debug an
ingestion failure; debug a formula recalc; Excel add-in troubleshooting; add an admin tab; work with the
field catalogue; seed script conventions; multi-mode awareness checklist.

### 5.4 Keeping it current
Each context doc says what triggers an update (new variant → domain and architecture context; new task
pattern → a new procedure; new production pitfall → that procedure's pitfalls section; module structure
change → repository layout).

## 6. Runbooks

Operational runbooks (deploy, config sync, data fixes) are separate from development guidance and follow
`templates/runbook.md`:
- what the runbook does, in three bullets;
- pre-flight checklist;
- numbered steps, each with the exact command, the **expected output**, and what to send to whom;
- verification after each state change;
- rollback section;
- **What NOT to do** list.

## 7. Decision records

Decisions with lasting consequences get a short record (`templates/decision-record.md`) or a row in the
architecture doc's decisions table: decision, rationale, consequences. Agents must not undo a recorded
decision by accident ("Handsontable v14.6.2 locked; v16, v17 tested and reverted").

## 8. Status document (local)

A local status doc tells agents where the project is *right now*: what shipped recently, what is broken in
the live environment, what comes next, and an *As of* date. It goes stale quickly; agents check its date
against `git log` (`01 §1.3`). Keep it local-only: it often contains environment details that should not
be published.
