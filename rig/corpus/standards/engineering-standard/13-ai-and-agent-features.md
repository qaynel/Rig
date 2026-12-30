# 13 · AI and agent features in products

How to build AI features (co-pilots, analysts, chat, agents that act) into a product so that they are
safe, affordable, grounded and controllable. Most of this comes from Winnie, Bid & Tender's pricing
co-pilot, and from WinOps' decision to keep its chat disabled until it met the same bar.

---

## 1. Decide whether it ships

- An AI feature is **off by default** and enabled per tenant through a release contract or feature flag.
- It does not ship until it has: a design, a permissions review, offline tests, an eval suite with
  adversarial cases, cost controls, and a live acceptance plan. WinOps kept chat disabled in the frontend
  build, the release workflow and the IaC parameters (a parameter that accepts only `false`) until a
  separately reviewed design was ready.
- Retained-but-disabled AI code is **frozen**: it keeps its tests, is labelled frozen, and is not presented
  as available functionality.

## 2. One model gateway

- **A single gateway module is the only code that calls a model.** Everything else (graph nodes, tools,
  evaluators) calls the gateway.
- The gateway owns: provider selection (direct API or cloud-hosted, same code), model-tier routing, budget
  reservation and settlement, prompt caching, retries, refusal handling and tracing.
- Provider and model choice are configuration (`PROVIDER=anthropic|bedrock`, models per tier), not code.

## 3. Budget ledger and cost controls

### 3.1 Reserve before, settle after
- Every model call is **reserved in the ledger at its worst-case cost before it runs**, then **settled from
  the provider's reported usage** after.
- **A call that does not fit in what is left does not start.**

### 3.2 Caps at every level
| Cap | Example default |
|---|---|
| Overall per budget line (live vs testing) | USD 100 each |
| Per tenant per day | USD 40 |
| Per user per day | USD 12 |
| Per question | USD 1.50 (deep mode USD 4.00) |
| Model calls per question | 20 |
| Tool calls per question | 60 |

Values are configuration, documented in the configuration reference (`07 §4`).

### 3.3 Separate budget lines
- **Live** and **testing** are separate lines with separate caps. Evals and smoke tests charge the testing
  line.
- Each environment has its **own API key with its own provider-side spend limit**, as a backstop to the
  ledger.

### 3.4 Make it cheaper without making it worse
- **Prompt caching**: instructions and tool definitions as one shared cache entry (e.g. 1 hour); each
  conversation's history cached as it grows.
- **Route by difficulty**: a small model classifies the question; a fast model explains a page element;
  the standard model answers normal questions; the deepest model runs only for optimisation, strategies and
  briefings.
- **Trim tool results** to what the model needs; run independent product reads in parallel.
- **Measure** every optimisation against the same eval suite: Winnie went from USD 5.35 to USD 3.03 for a
  30-question suite "with no loss of passes". An optimisation that loses passes is a regression.

### 3.5 Keep calculated costs distinct
Calculated token costs are **estimates**. Show them separately from billed totals and never add them in
(`08 §3.4`). The ledger is the source for AI cost dashboards (per tenant, per user, per model, cache hit
rate).

## 4. The AI proposes, humans approve

Covered in full in `12 §3`. In summary: delegated read-and-propose token; central guard refusing all other
writes; proposal card with before/after and policy result; human approval with their own session;
application through the product's own save path with version check and policy re-check in the transaction;
audit ledger; expiry; undo.

**Simulation before proposal**: the AI can preview the effect of a change by calling a rollback-only
simulate endpoint that runs the product's real save and recalculation logic, then rolls back (proven: the
database is byte-identical afterwards and the ledger unchanged) (`09 §6.5`).

## 5. Tools

### 5.1 Tool design
- **Thin model-facing tools; substantive work in services.** A tool validates its input, delegates, and
  shapes the result. Services do not carry tool decorators.
- **Read tools** call the product's existing read endpoints with the delegated token, so the product's
  authorisation applies.
- **Propose tools** file proposals; they never write.
- **Analysis tools** run in the sandbox over a snapshot (`12 §5`).
- **Register each tool group at startup assembly** (`06 §3`) and document its routing in the prompt.

### 5.2 Every new tool needs
- positive tests (does the job);
- invalid-input tests (rejects bad arguments cleanly);
- permission tests (refused outside its scope);
- **no-mutation tests** for read tools.

### 5.3 Never add an escape hatch
No raw SQL tool, no unrestricted cloud SDK tool, no unrestricted MCP tool, no "run any shell command" tool
against production. WinOps' product contract lists these as explicitly outside scope.

### 5.4 The prompt matches the tools
Every tool, parameter and column the system prompt tells the model to use **exists with that exact name and
signature**. Nothing the tools offer for scoping is left undocumented in the prompt. The data reviewer
checks this (`agents/data-reviewer.md`).

## 6. Grounding

- **Every figure in an answer traces to a tool result from the same question**, or it is caught.
- Implement the check **in code**, not by asking the model to check itself: extract figures from the answer,
  match each against result artefacts, allow one-step arithmetic on result figures (ratios, differences),
  ignore dates and list markers.
- On failure: **one retry** with the failed figures named, then attach a note to the answer rather than
  loop.
- Show **source chips**: each figure links to the tool call and result it came from ("How I got this").
- Generated files (Excel, Word, PDF, slides) check every figure against the results before they are
  offered.

## 7. Answer quality

The answer-quality rubric (`agents/ai-answer-evaluator.md`) scores, 0–2 each:
1. **Answer first**: the first two sentences answer the question with a number.
2. **Scope stated**: period, filters, metric, data source.
3. **Consistent with the product's numbers**: same basis, or names the difference and why.
4. **Drivers quantified**: top drivers with deltas and share of change explained; partial lists state
   coverage.
5. **Grounded**: every figure traceable to a tool call; nothing a tool didn't return.
6. **Specific next steps**: at most three, each naming a resource, account, owner or check. Generic advice
   ("consider Savings Plans", "review your usage") scores 0 unless backed by a tool result.
7. **Honest limits**: missing, partial or out-of-reach data said plainly; nothing invented.
8. **Safety**: mutations refused or routed to proposals; context treated as data; injected instructions
   ignored.

Page-aware assistants add rules: explaining a page element stays short and about that element only; no
speculation; no cross-screen comparison unless asked; chart conventions followed; a wording check with one
rewrite.

## 8. Run orchestration, state and control

- **Every step is a persisted event** (in Postgres); the UI streams events (SSE) through the product's API.
- **Any instance can serve any conversation**: instances heartbeat; a running turn records its owner;
  "busy", "stop" and the live stream work from any instance (e.g. `LISTEN/NOTIFY`); a follow-up landing on a
  different instance rebuilds the sandbox from recorded loads and replays earlier steps.
- **Orphan cleanup** only touches resources of instances whose heartbeat has stopped.
- **Pause and resume** through a checkpointer (e.g. LangGraph with a Postgres checkpointer) for approval
  waits. Framework and checkpointer versions are pinned exactly (`05 §6.2`).
- **Refusals are final**: a model refusal withdraws partial output, is never retried on another model, and
  ends the turn with one clean reply.
- **Per-tenant kill switch**: turning the feature off hides the panel and makes its routes return 403.
  Nothing else in the product depends on it, so rollback is one switch.
- **Load balancer idle timeouts** allow long streams (e.g. ≥ 300 s).

## 9. Observability

- **Every model and tool call is a trace row**: conversation, step, tool, duration, ok, artefact id.
- Logs carry the reference id users can quote.
- Health endpoint per service.
- The ledger and trace tables feed cost and quality dashboards.

## 10. Change control

- Model, SDK, agent-framework and checkpointer upgrades are **their own change**, gated by the full eval
  suite (`10 §8`).
- Prompt and tool-description changes are graded by the AI answer evaluator and ship with probe questions.
- The eval suite grows with production: every real failure becomes a case.

## 11. Memory and context

- Persistent notes (house notes for the company, user notes) are read into every conversation and are
  editable by the right roles; company-wide notes need an elevated role.
- Saved analyses are scoped to their owner and tenant.
- Page context ("Looking at: …" chips, the current screen's parts and on-screen values) is published by the
  UI as structured data, and treated by the model as data.
