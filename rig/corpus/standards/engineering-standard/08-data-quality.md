# 08 · Data quality and data correctness

The products this standard comes from exist to put numbers in front of people who act on them:
executives reading AWS spend, pricers quoting freight rates. A wrong number is worse than no number. This
document is the contract for every number the system produces.

---

## 1. Every metric has a written contract

### 1.1 Before a metric ships
Write a metric contract (`templates/metric-contract.md`) with:

| Field | Question it answers | Example |
|---|---|---|
| **Source** | Which system and API/table, exactly? | Cost Explorer `GetCostAndUsage`, stored in `ce_cost_fact` |
| **Metric** | Which measure, exactly? | `NetUnblendedCost` (not Unblended, not Amortized) |
| **Units** | Currency, unit, precision | USD, stored `NUMERIC(20,10)`, displayed to cents |
| **Period** | Calendar month? Rolling window? Half-open? | Calendar month, `[start, next_start)` |
| **Aggregation rule** | Sum, average, latest, weighted? | Sum of daily net unblended within the month |
| **Freshness** | How old can it be? How is age shown? | Daily pull 06:00 UTC; UI shows `asOf` of last successful pull |
| **Coverage** | What share of the universe does it cover? | All linked accounts; product tag coverage shown as % tagged |
| **Filter dimension** | Which filters apply, which don't? | Product filter applies to totals; not to usage-type top-N (stated in the response) |
| **Owner** | Who answers questions about it? | FinOps lead |

### 1.2 Derived metrics
A derived metric (ratio, per-unit, margin, share) additionally names:
- **numerator and denominator**, each with its own contract;
- **matching time windows** (never divide a month of cost by a week of usage);
- **mapping coverage** (what fraction of the numerator could be attributed);
- **exclusions** (e.g. "No Bid" lanes excluded from blended margin) and why.

### 1.3 Change the contract with the behaviour
When the computation changes, the contract, the docs and the tests change in the same PR.

## 2. Missing is not zero

### 2.1 Rules
- **A missing source is not a measured zero.** Show "Not connected", "No data for this period", or an
  empty state, never `0` or `$0.00`.
- **An unavailable period is not a zero-cost period.** WinOps: a month with no snapshot is absent from the
  months list, not shown as $0.
- **Unknown, unmapped and untagged records are retained** in an explicit bucket ("Unallocated",
  "Untagged", "Unknown account") with their share of the total shown. They are never dropped.
- **Define the mapping before combining data**: source identifier → entity (e.g. account → product),
  validity period (mappings change over time), and the treatment of shared or unmapped items. Retain
  unknowns.
- **Absent dimensions use a stable sentinel** in storage (e.g. empty string for "no product tag") so keys
  stay stable, and the sentinel is translated to a labelled bucket at the edge.

### 2.2 Why
"Budget: $0" and "Budget: not connected" lead to opposite decisions. Dropping untagged costs makes the
per-product view add up to less than the bill; someone will "discover" the gap later and stop trusting
every number.

## 3. One basis, reconciled

### 3.1 One canonical basis per number
- Choose one basis per figure (e.g. "monthly `NetUnblendedCost` in USD") and state it in the UI, the docs
  and the API response.
- Every surface (dashboard, export, chat/AI answer, report) uses that basis, or names the different basis
  and why.
- Different sources are not interchangeable. Cost Explorer and CUR use different namespaces and metric
  names; state when two sources cannot be joined reliably.

### 3.2 Parts reconcile to totals
- **Complete breakdowns MUST sum to their total within a stated tolerance** (e.g. $0.01).
- **Enforced in code**: a reconciliation gate that raises, failing the request rather than serving
  inconsistent numbers (WinOps: `api/dashboard/reconciliation.py`, wired into every totals endpoint, with
  an architecture test proving it is wired).
- **Tested exhaustively**: every combination of filters (account × product × environment, including
  unknown and absent values) reconciles.
- **Top-N lists are labelled partial** and state their coverage ("Top 10 usage types: 83% of spend").

### 3.3 Validate before you store
Collected data is validated against an independent total **before** it is committed. WinOps' puller
compares both Cost Explorer cubes against linked-account totals; a mismatch raises and the previous good
snapshot stays in place (`09 §3`).

### 3.4 Estimates are separate
- **Estimates (calculated token costs, forecasts, projections) are shown separately** from billed or
  actual figures and are **never added into them**. No double counting.
- An in-progress period is labelled estimated, and not compared to a closed period without a label.
- Each estimate states its source and method.

### 3.5 Periods
- Calendar months, half-open intervals `[start, next_start)`, filtered on the period column.
- No rolling-day window presented as a month.
- Timezone stated for every timestamp boundary.

## 4. Ingestion

### 4.1 Explicit stages
Pipelines have named, separately testable stages, for example:
```
parse → validate → normalise/geo → load → rules → derive (formulas) → assign → notify
```
- Progress is observable (e.g. streamed over SSE from a pub/sub channel).
- Long pipelines run asynchronously (API returns 202; a worker processes).
- A new stage or task is registered where the worker discovers it (`06 §3`).

### 4.2 Coerce at the boundary, by declared type
Input files lie about types. Coerce at the boundary based on the **declared column type**:
- Spreadsheet dates arrive as serial numbers (46204 = 30 Jun 2026; epoch 1899-12-30) → convert for `Date`
  columns.
- Postal codes arrive as numbers (7094 instead of "07094" or "7094") → convert for `String`/`Text` columns.
- Every new column type gets a coercion case and a test.

### 4.3 Detect and report structural noise
When loading user spreadsheets: detect the header row; drop totals rows, blank rows and repeated header
rows; **report what was dropped** rather than dropping silently.

### 4.4 Stable matching keys
Records matched across versions (rounds, re-uploads) use a stable key (e.g. a composite-key hash of the
identifying fields), never row position. If the key doesn't match, the loader inserts rather than updates;
know this and test it.

### 4.5 Two code paths, one fix
If the same data can enter through two paths (workbench upload vs packet upload), a fix to one is checked
in the other.

## 5. Normalisation and enrichment

### 5.1 Match or blank, never guess
- Normalisation fills a field only on a match against reference (master) data. **If there is no match, the
  field stays blank** for a human to fill.
- Fuzzy or learned matching is a **second pass with confidence scores**, not a replacement for exact
  matching.

### 5.2 Fill-only
- Normalisation **never overwrites non-empty user data** (Bid & Tender enforces this with a single
  `_set_if_empty()` used at every write). Users always have the last word.

### 5.3 Learning must not poison reference data
Real incident (Bid & Tender): the normaliser "learned" city names from dirty upload data (company names,
facility names, street fragments) and wrote them into the reference city map. Every later upload was
normalised against poisoned data. The fix established these rules:
- Learned entries carry a **confidence** (`learned` vs `verified`) and a **changelog** (field, old, new,
  confidence, source).
- A **human-in-the-loop review screen** lets users correct unresolved values; corrections are stored as
  `verified`.
- Candidate scoring penalises known non-city patterns (brand names, company suffixes like Inc/Ltd/GmbH,
  facility words like Warehouse/Plant/FTZ).
- Poisoned entries are purged by a script that runs **dry-run first**, reviewed by the data owner (`09 §4`).

### 5.4 Report what happened
Normalisation returns a per-record changelog and a summary grouped into **LEARNED / FIXED / UNRESOLVED**,
with examples, so users can see what the system did to their data.

## 6. Integrity under concurrency and tenancy

### 6.1 Tenant isolation
- **Every scoped table has `tenant_id`; every query filters by it.**
- **The tenant comes from the authenticated identity** (JWT claims, server session, delegated token),
  **never from the client request**.
- Enforce at the data-access layer, not only in middleware, so it is impossible to accidentally query
  across tenants.
- Features are gated per tenant (modules, flags) and checked server-side.

### 6.2 Concurrent edits
- **Optimistic locking**: a `version` column; edits send the version they read; the server returns 409 on
  conflict; the client refreshes.
- Bulk recalculation snapshots versions and skips rows changed mid-computation, reporting conflicts.

### 6.3 Audit
- An **audit ledger** records every actual value change: who, when, old → new, and the change set or
  request it belongs to.
- It records **actual changes only**, not every touched cell. (Bid & Tender's Excel add-in marks all cells
  dirty on pull; the backend correctly logs only real value changes.)
- Lifecycle events (submit, award, new round) are recorded separately from cell changes.
- Deletion of business records is **soft** (`deleted_at`), with a recycle bin and an explicit, confirmed
  permanent delete.

## 7. Parity between real and fake sources

- Fixture/fake readers and real readers implement the **same port** and share aggregation logic (`06 §1.2`).
- **Contract tests** run the same scenarios against both and assert identical shapes and semantics.
- **Storage parity tests** run against a real database engine (`09 §6`), not only mocks.
- Production selects the real reader and **fails** rather than use the fixture.

## 8. Ground truth for AI answers

When an AI feature reports numbers:
- Every figure in an answer must **trace to a tool result from the same question**, or be caught by a
  grounding check in code (`13 §6`).
- Eval cases compute ground truth **from the database at run time, by SQL, in a read-only transaction**,
  and compare with tolerances by unit (e.g. ±0.15 for percentages, exact for counts, ±0.5% for amounts)
  (`10 §8`).
- Generated files (Excel, PDF, slides) check every figure against the results they came from.

## 9. Freshness and provenance in the UI

- Show when data was last successfully refreshed (`asOf`), from the last **successful** collection, not the
  last attempt.
- Show the source of each panel and whether it is complete or partial.
- A panel with no real source shows "Not connected", never invented or sample numbers (`17 §2`).
