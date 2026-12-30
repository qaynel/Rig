# 05 · Code quality

Rules for the code itself: types, lint, format, naming, comments, structure, dependencies and error
handling. Wherever possible these are enforced by tooling, not by reviewers. A rule a machine can check
belongs in the fast check (`{profile.commands.fast_check}`).

---

## 1. Tooling is the style guide

- The project's formatter and linter are the style authority. Do not argue style in review; configure it.
- Every rule below that a tool can enforce MUST be enforced in the fast check and in CI.
- Never add per-line suppressions (`# noqa`, `# type: ignore`, `// eslint-disable`) to get a change through.
  If a suppression is genuinely needed, it names the rule and the reason:
  `# type: ignore[arg-type]  # boto3 stubs type this as str; API accepts list`.
- Use the project's existing exceptions (e.g. allowed typography confusables) instead of inventing new ones.

## 2. Python

### 2.1 Types
- `mypy --strict` (or pyright strict) over all source. Framework plugins on (e.g. `pydantic.mypy`).
- Public functions have full type signatures. No implicit `Any` at module boundaries.
- Data crossing a boundary (HTTP request/response, queue message, DB row, config) is a typed model
  (Pydantic model, dataclass, `TypedDict`), not a bare `dict`.
- Use `Decimal` (or integer minor units) for money. Never `float` for amounts that are summed or compared
  to a tolerance.

### 2.2 Lint
Ruff with at least these rule families:

| Code | Family | Why |
|---|---|---|
| `E`, `W` | pycodestyle | Basic correctness and whitespace |
| `F` | pyflakes | Unused imports/variables, undefined names |
| `I` | isort | Deterministic import order (smaller diffs) |
| `N` | pep8-naming | Consistent naming |
| `UP` | pyupgrade | Modern syntax for the target version |
| `B` | bugbear | Likely bugs (mutable defaults, loop-variable closures, broad except) |
| `C4` | comprehensions | Simpler, faster comprehensions |
| `PT` | pytest style | Consistent, correct tests |
| `SIM` | simplify | Remove needless complexity |
| `RUF` | ruff-specific | Ambiguous characters, mutable class defaults, etc. |

`E501` (line length) is left to the formatter.

### 2.3 Format
- `ruff format` (or black): double quotes, line length 100, target the deployed Python version.
- Format check runs in the fast check. A failing format check is fixed by running the formatter, not by hand.

### 2.4 Python version and runtime
- Pin the runtime version in one place (`requires-python`, Dockerfile, IaC runtime) and test on it.
- Deployment drift in runtime version (e.g. Lambda running `python3.11` when the template says `3.12`) is
  fixed before debugging anything else on that function (`16 §6`).

## 3. TypeScript / frontend

- `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`,
  `isolatedModules`, `noEmit` for the typecheck pass.
- Typecheck runs in the fast check and in CI.
- API clients are typed from the server's schema (e.g. `openapi-fetch` over a generated `schema.gen.ts`),
  regenerated from the running API when the API changes. Never hand-edit generated types.
- Server state through one library (e.g. TanStack Query), not ad-hoc `useEffect` fetches.
- One path alias for the source root (e.g. `@` → `src`), used consistently.

## 4. Structure and naming

- **Small modules, descriptive names.** A file does one thing; its name says what.
- **Typed boundaries** between modules: functions take and return typed values, not loose dicts.
- **Follow the neighbouring code.** Match the patterns of the module you are in, even where it departs
  from the ideal (`06 §1.3`).
- **Names describe behaviour, not history or tooling.** No `new_`, `v2_`, `fixed_`, `claude_` prefixes.
- Constants live next to the code that owns them, not in a global grab-bag, unless shared across modules.

## 5. Comments and docstrings

- Comment only the **why** the code cannot show. One line where possible.
  - Good: `# Cost Explorer returns the current month as estimated; label it, don't compare it to closed months.`
  - Bad: `# loop over the rows`
- Docstrings on public modules, classes and functions state the contract: inputs, outputs, errors raised,
  side effects. Test files open with a docstring stating what property they prove (Winnie's tests do this
  well: *"Every figure in an answer traces to a result from the same question, or it is caught."*).
- Known limits use the shortcut form: `# shortcut: <limit>, <when to upgrade>` (`04 §2.3`).
- Tests that need special setup say so in their header (which database copy, which migrations, which
  seeds), and agents read that header before running them (`09 §6`).
- When behaviour changes, update the docstrings and comments that describe the old behaviour.

## 6. Dependencies

### 6.1 Adding a dependency
- Never add a dependency for a few lines of code.
- Every dependency line carries a comment: **what it is for** and, if not obviously permissive, **its
  license**:
  ```toml
  "searoute==1.6.2",   # Apache-2.0: sea routes on the open shipping-lane network (Ocean map)
  "highspy>=1.16.0",   # MIT: MILP solver for pricing optimisation
  ```
- Licenses MUST be permissive (MIT, BSD, Apache-2.0, ISC) unless a commercial license is recorded next to
  the dependency.
- Dev/test-only dependencies go in the dev group, never in production requirements.

### 6.2 Pinning
| Situation | Pin | Example |
|---|---|---|
| Libraries whose upgrade changes behaviour you depend on (agent frameworks, LLM SDKs, checkpointers, UI grids) | Exact `==`, upgrades only as their own change, gated by evals/tests | `langgraph==1.2.22  # upgrades go through the evaluation sets, never in passing` |
| Known incompatibility | Upper bound with reason and removal condition | `bcrypt<4.1  # passlib 1.7.4 incompatible; remove when passlib 1.8 lands` |
| A version tested and reverted | Lock with the reason | "Grid v14.6.2 locked (v16, v17 tested and reverted)" |
| Everything else | Lower bound (`>=`) plus a lock file | `httpx>=0.28.0` |

### 6.3 Production vs design-time
A library allowed only at design time or in tests says so next to the dependency, and production paths
MUST NOT import it:
```toml
"openpyxl>=3.1.5",   # design-time only (scripts/) and tests/ — never on production paths
```
Prefer an architecture test that fails if a production module imports it.

### 6.4 Audits
Keep `npm audit` / `pip-audit` clean. Fix advisories as their own change (`fix(frontend): upgrade X and
clear npm audit advisories`), not buried in a feature.

## 7. Error handling

### 7.1 Fail closed
- Missing or invalid configuration stops startup with a clear message. No silent defaults in production.
- An authentication or authorisation step that cannot complete **denies**.
- A data source that cannot be reached returns an explicit error or "not connected", never stale or fixture
  data presented as current.

### 7.2 Never swallow
- No bare `except:` or `except Exception: pass`. Catch the specific exceptions you can handle.
- If you catch to translate, re-raise a domain error with the original chained (`raise X from e`).
- Optional, non-critical work may fail softly **if** the failure is recorded (e.g. WinOps: optional
  Cost Explorer signal calls that fail are recorded as pull warnings; validated cost facts still commit).

### 7.3 Users see a reference, logs see the detail
- Users get a short, plain message and a **reference id** they can quote.
- The full exception, with context, goes to the structured log under that reference id.
- Never put stack traces, SQL, internal hostnames or secrets in a user-facing message or a streamed
  `error` frame.

### 7.4 A domain error hierarchy
Define one base error per service (e.g. `RateAIError`) with typed subclasses, mapped to HTTP status codes
in one place (exception handlers in the app factory), not scattered `HTTPException`s in services.

### 7.5 Never cut
Error handling that prevents data loss, and validation at trust boundaries, are never removed for brevity,
including when moving or merging code.

## 8. Performance hygiene

- Set-based SQL over per-row loops for bulk work (Bid & Tender: 10,000 lanes recalculated in under 2
  seconds with ~23 sequential `UPDATE`s, versus minutes row by row).
- Bound every read: maximum rows, maximum months, maximum bytes scanned (WinOps: 24 months, 50,000 rows).
- Bound every external call: timeouts on HTTP clients, statement timeouts on the database
  (e.g. `statement_timeout=60s`), connection pool limits with pre-ping and recycle.
- Choose libraries for the production workload, and record why (`calamine` for reads, `xlsxwriter` for
  writes: memory and speed at scale).
- Do not claim performance numbers you did not measure (`10 §7`).
