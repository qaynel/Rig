# 06 · Architecture and boundaries

How code is layered, where boundaries sit, and the structural rules that prevent the most expensive class
of bugs: changes that compile and pass tests but silently do nothing, or silently do the wrong thing for
one variant.

---

## 1. Layering

### 1.1 Web services: router → service → repository
Every backend module follows three layers, plus models and schemas:

```
router.py      HTTP concerns only: path/query params, request/response models, auth dependencies
service.py     Business logic: validation, orchestration, state transitions, cross-module calls
repository.py  Data access: queries, ORM operations, bulk operations
models.py      ORM models
schemas.py     Request/response models (Pydantic)
```

Rules:
- **No business logic in routers. No HTTP concepts in services** (no `Request`, no status codes, no
  `HTTPException` in a service).
- **No router calls another router.** Shared behaviour lives in a service.
- **No repository contains business logic.** It returns data; the service decides.
- **A new module is not live until registered** in the app factory (`06 §3`).

### 1.2 Domain cores: ports and adapters
Where the same logic must run against several data sources (real cloud API, database snapshot, test
fixture), use ports and adapters:

```
ports/       Interfaces (protocols/ABCs) the domain depends on: CostDataSource, InventorySource
adapters/    Implementations: postgres/, fixtures/, aws/ — each satisfies the same port
services/    Domain logic, depending only on ports
```

Rules:
- **Dependencies point inward.** Domain code imports ports, never adapters.
- **Shared aggregation logic lives once**, above the readers. In WinOps, one `CeCostDataSource` does the
  aggregation for both the Postgres reader and the fixture reader, so they cannot disagree on semantics.
- **Every adapter is covered by contract tests** asserting identical shapes and semantics (`08 §7`).
- **Fixture adapters are test doubles only.** Production selects the real adapter and fails if it can't;
  it never falls back to the fixture (`00 §5`).

### 1.3 Follow the neighbouring code
Large modules sometimes depart from the pattern (flat files, sub-packages). Match the local style of the
module you are in rather than imposing the ideal in one corner. Raise the inconsistency separately if it
matters.

## 2. Deterministic paths stay deterministic

Code that produces numbers people act on (dashboards, prices, invoices, financial totals, compliance
reports) MUST NOT import LLM, agent or model-runtime code.

- Enforce with an architecture test that walks the imports of those modules
  (WinOps: `test_dashboard_llm_free.py`).
- The same applies to network clients a path must not use. WinOps' dashboard read path imports no AWS or
  Cost Explorer client (`test_ce_read_path_offline.py`): page views read stored snapshots only.
- AI features may *read* deterministic outputs; deterministic code never *depends on* AI outputs.

## 3. Registration points

A registration point is a place where new code must be listed or it silently does nothing. These are the
most dangerous bugs in a codebase: no error, no failing test, the feature just never runs.

### 3.1 Examples
| Registration point | What happens if you forget |
|---|---|
| App factory `include_router(...)` | Endpoints 404; module "exists" but is not live |
| Background-task app `include=[...]` (e.g. Celery) | The task is enqueued and **silently never runs**, no error |
| Guard allowlist (e.g. a middleware that fences off a product line) | The new shared endpoint returns 409 for that product line |
| Delegated-token scope guard | An AI tool's call is refused, or worse, an unintended write is allowed |
| DI wiring / tool-group assembly at startup | The tool or service is never available |
| Mode → table / repository mapping | Shared code falls back to the default table (`06 §6`) |
| Frontend route table, nav, locale files | Page unreachable; strings show as keys |

### 3.2 Rules
- List every registration point in `{profile.registration_points}` and in the orientation file.
- A change that adds a module, task, endpoint, tool or variant MUST touch each relevant registration point.
- Where possible, add a test that fails if something is defined but not registered (e.g. every module
  under `tasks/` appears in the task app's include list).

## 4. Generated and copied code

- **Generated code: edit the generator, never the output.** Generated files carry a header saying how to
  regenerate them (e.g. `python -m src.modules.carrier_air.tender_ddl migration > alembic/versions/0113_...py`).
- **Copied code has one owner.** Code copied in at build time (e.g. chart builders copied from the web app
  into a sandbox image) is edited only at its source. The copy is a build artifact.
- **Generated API clients** are regenerated from the running API, not edited.

## 5. Boundaries between services and products

- **One writer per database.** A service keeps its own tables in its own database and never writes to
  another service's database (Winnie keeps its tables in the `winnie` database and never writes to the
  product database).
- **Cross-service writes go through the owner's API**, using its own save path, validations and audit
  ledger.
- **Product lines that must not touch each other are fenced** by a guard (middleware returning 409) *and*
  by database triggers refusing the same writes. Belt and braces: the guard gives a clean error; the
  trigger catches anything that bypasses the guard.
- **Optional features are isolated**: a kill switch turns them off and nothing else depends on them
  (`13 §8`).
- **Frozen compatibility code** (retained modules no longer on the main path) is labelled frozen in the
  orientation file, keeps its own contract tests, and is not extended.

## 6. Variants: the "every mode" rule

### 6.1 The problem
Products have variants: transport modes (Air, Ocean FCL/LCL, Road FTL/LTL), tenants, regions, product
lines, data-source flavours (CUR legacy vs CUR 2.0). Shared code routes by variant. **Shared code that does
not recognise a variant often falls back to a default branch, silently.**

Real examples (Bid & Tender):
- A revision-ledger query used a three-way ternary that fell through to `air_lanes` for road modes, so
  road edits were audited against the wrong table.
- Shared code that does not recognise a mode falls back to `air_lanes` by design, so a new mode "works"
  while reading and writing the wrong table.

### 6.2 Rules
- List the variants in `{profile.variants}`.
- **Any change to shared code MUST be checked against every variant.** Walk
  `checklists/variant-awareness.md`.
- **Prefer exhaustive dispatch over fallbacks.** A mapping lookup that raises on an unknown variant
  (`TABLE_BY_MODE[mode]`) beats one that defaults (`.get(mode, "air_lanes")`). In TypeScript, use
  exhaustive `switch` with a `never` check.
- **Two code paths for the same data are both fixed.** Bid & Tender has two ingestion paths (workbench
  upload and packet upload); award files go through the second. A fix in one is checked in the other.
- **Adding a variant has a layer list.** For Bid & Tender a new transport mode touches nine layers:
  migration, ORM model, service routing, field catalogue, templates, formulas, business rules, frontend,
  assignment, plus revision ledger, single-lane recalc routing, packet upload branches, the Excel formatter
  and dashboard KPIs. Keep the equivalent list for your product in the harness.

## 7. Configuration-driven behaviour

When behaviour is driven by configuration data (templates, rule tables, catalogues), document the
resolution chain end to end, so an agent knows every consumer of a config change. Bid & Tender example:

```
tender → template_id → tender_templates → template_fields
   ├─ ingestion column mapping
   ├─ grid column definitions
   ├─ Excel download layout
   ├─ packet structure
   ├─ formulas
   └─ business rules
```

A change to template resolution touches all six consumers.

## 8. Execution models for bulk derived values

When derived values are computed in bulk (formulas, enrichment, scoring):
- Express each derived value as set-based SQL (`(target_column, sql_expression)`) run as sequential
  `UPDATE … WHERE tenant_id = :t AND tender_id = :id AND round_number = :r`.
- **Order matters.** A value runs after everything it depends on. Keep the list in dependency order and
  comment the dependencies.
- **Enrichment that joins other tables runs before the formulas**, which cannot join.
- **Wrap nullable inputs** (`COALESCE(col, 0)`) and know what the fallback means for the result.
- **SQL parameter names MUST NOT collide** with column or CTE aliases (a CTE alias `rn` once collided with
  a `:rn` parameter; use `rnk`).
- **Respect manual overrides.** If a field is flagged as manually overridden, recalculation preserves it;
  downstream values still recalculate.
- **Be version-safe.** Snapshot the row version before computing; skip and report rows whose version
  changed mid-computation rather than overwriting a concurrent edit.
- **User-defined formulas run in a sandboxed evaluator** (e.g. `simpleeval`), never `eval`/`exec`.
- Single-item recalculation (a cell edit) may use a fast per-row path, but MUST produce the same result as
  the bulk path. Test both against the same inputs.
