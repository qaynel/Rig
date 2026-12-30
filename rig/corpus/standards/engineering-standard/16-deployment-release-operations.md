# 16 · Deployment, release and operations

Agents build; humans deploy. This document covers how releases are produced so a human can deploy them
safely, how live acceptance is done, how incidents are triaged from logs, and how to roll back.

---

## 1. Humans deploy

- Deployment is a **human-run runbook** (`docs/deployment.md`), performed by an operator with approved
  credentials. Agents do not deploy.
- Agents prepare: artifacts, the runbook, the exact commands and console steps, the expected outputs, and
  the acceptance checks.
- When asking a human to fetch live information, give **exact steps**: which account, which region, which
  console page, which button, what to copy back.
- A release workflow's presence in the repo **does not mean** an environment is ready or a deployment has
  run.

## 2. Immutable artifacts, promoted

- CI builds **immutable artifacts** (per component: infrastructure, backend, frontend) with a manifest
  (commit, build run, checksums).
- A release workflow **promotes** a reviewed artifact into an environment through a **protected
  environment** with required human approval. It never rebuilds during promotion.
- Non-production first, with its own protected environment; production is a separate, explicitly reviewed
  environment.
- **Release contracts** are checked offline before promotion (e.g. a release-simulation target that
  validates the manifest and required parameters, and rejects forbidden values like an AI feature flag
  that must stay `false`).
- Deploy pipelines that auto-deploy on branch merge run migrations and a **health-check gate** before
  traffic shifts.

## 3. Environment-neutral artifacts

- Build the frontend **without** environment values. At promotion, write the environment's public
  configuration into a small runtime config file (e.g. `runtime-config.js`), upload it with **no-cache**
  headers, and invalidate it together with the HTML entry point.
- Hashed static assets get long, immutable cache lifetimes; HTML and runtime config are never cached.
- Never put secrets in frontend configuration (`07 §3.3`).

## 4. Bootstrap order and chicken-and-egg values

When stacks depend on each other's outputs (a cross-account role needs the application role ARN, which
exists only after the application stack is created):
- Document the **bootstrap order** step by step.
- Use a **temporary broad value** only where unavoidable (e.g. trust the account root), mark it
  short-lived, and **narrow it immediately** once the real value exists, before live acceptance.
- Use valid placeholders for values not yet known (e.g. `https://bootstrap.invalid` as the allowed
  origin), then promote again with the real value.

## 5. Live acceptance

After each promotion, a human runs the acceptance checks and records evidence:
1. Trigger the collector once; it returns `ok` with an id and row count.
2. Inspect the newest run record: status `ok`, completed range, recorded API calls. A failed run must not
   have replaced the previous snapshot.
3. The API through the public edge returns the expected data and a non-null freshness timestamp.
4. Compare a complete period against the source system using the **same metric and scope**; confirm
   breakdowns reconcile within the tolerance.
5. Negative checks: an unapproved account is denied; direct API access without the edge's origin proof is
   rejected; the browser loads only approved origins.
6. Disabled features are visibly absent.

Record command output, timestamps, the selected period and **sanitised** resource names in the team's
evidence store. Never record credentials, tokens or full DSNs. **Local fixtures and unit tests are code
evidence only; they are not live evidence** (`02 §2`).

## 6. Triage from live logs

When a user supplies logs or describes a live failure, produce findings a human can act on, each tied to a
log line and a code path. Never guess root causes, and never "fix" by weakening a control.

### 6.1 Inventory before interpreting
- Count files, rows, invocations (`START`/`END`/`REPORT`), cold starts (`INIT_START`), and status codes per
  endpoint. **Check that the counts reconcile.**
- Note the time window and timezone.
- Learn which revision was deployed: compare traceback line numbers with `git show <sha>:<path>`.
- **Redact** emails to labels (Identity A/B) before writing anything to the repo.
- Small samples are not failure rates. Say so.

### 6.2 Map signatures to code
Keep a signature table in the repo's `triage-live-logs` skill (`skills/triage-live-logs/SKILL.md`). Example
rows (WinOps):

| Signature | Meaning in code | First read-only checks |
|---|---|---|
| `403`, no subject recorded, cold start finishing in a few ms | Origin check failed (it runs before anything that could fetch keys) | Edge custom header vs function secret |
| `401` in ~ms | Missing/non-Bearer `Authorization` header (no I/O) | Header forwarding at edge and gateway |
| `401` after hundreds of ms on cold start | Token verification failed after fetching signing keys | Project ID matches frontend; token expiry; outbound access to key server |
| `COLUMN_NOT_FOUND` | Query against the wrong table or a schema flavour mismatch | Which column; table config; schema vs allowlist |
| Query cancelled: bytes scanned | Scan cap hit | Is the time filter on a partition column? |
| Runtime in `INIT_START` differs from the template | Deployment drift | **Fix the runtime before debugging anything else** on that function |
| Readiness probe 404 at cold start | Web adapter probing `/` | Usually benign |

Confirm each mapping by opening the cited file: handlers change.

### 6.3 Write findings in three labelled sections
- **Observed**: log facts with counts and timestamps.
- **Code path**: the `path:line` each signature maps to.
- **Hypotheses to test**: ordered, each with the read-only command or console check that would confirm or
  reject it.

Do not merge distinct failure signatures into one cause without evidence.

### 6.4 Never
- Propose enabling dev mode in a deployment, or disabling the origin check, the allow-list or the scan cap,
  to make an error go away.
- Run mutating cloud commands; hand console or CLI changes to the user as steps.
- Commit raw exports, emails, account IDs or ARNs. Put a redacted summary in the status doc instead.

## 7. Rollback

- **Code**: promote the last known-good retained artifact through the same protected workflow, then repeat
  the applicable acceptance checks.
- **Git**: `git revert -m 1 <merge sha>` for a merged PR.
- **Data**: transactional snapshot replacement means a failed collection preserves the previous good data;
  database restore follows the provider's and team's approved procedure.
- **Optional features**: the per-tenant kill switch (`13 §8`).
- **Migrations**: additive migrations can usually stay in place when code is reverted; say so in the
  runbook's rollback section.

## 8. Operations basics

- Health endpoint per service; deployments gate on it.
- Structured logs to the platform log service with explicit retention; reference ids users can quote.
- Traces for AI calls (`13 §9`).
- Error boundaries in the frontend (no white screens in production).
- Containers restart on failure; services are stateless where possible so instances can be added freely.
- Record known gaps honestly in the architecture doc's *Technical debt & open items* (e.g. "no WAF, no
  alarms, no customer-managed KMS keys").
