---
name: triage-live-logs
description: Use when the user supplies production log exports, function errors, or describes a failure in a deployed environment. Turns logs into evidence-backed findings mapped to exact code paths, without guessing root causes or weakening controls.
---

# Triage live logs

Goal: findings a human can act on, each tied to a log line and a code path. Small samples are not failure
rates; say so.

## 1. Inventory before interpreting

- Count files, rows, invocations (`START`/`END`/`REPORT` or equivalent), cold starts (`INIT_START`), and
  status codes per endpoint. **Check the counts reconcile.**
- Note the time window and timezone.
- Determine the deployed revision: compare traceback line numbers with `git show <sha>:<path>`.
- **Redact** emails to labels (Identity A/B) before writing anything to the repo.

## 2. Map signatures to code

Maintain this table for the repo. Rows below are a starting set from a serverless dashboard; replace them
with real signatures as you meet them, and confirm each by opening the cited file — handlers change.

| Signature | Meaning in code | First checks (read-only) |
|---|---|---|
| `403`, no subject recorded, finishing in a few ms on cold start | Origin proof failed (it runs before anything that could fetch signing keys) | Edge custom header value vs the function's origin secret |
| `403` with subject recorded | Allow-list or verified-identity check failed | Allow-list contents; whether the identity is verified |
| `401` in ~ms | Missing or non-Bearer `Authorization` header (no I/O) | Header forwarding at the edge and gateway |
| `401` after hundreds of ms on cold start | Token verification failed after fetching signing keys | Project/audience matches the frontend; token expiry; outbound access to the key server |
| `COLUMN_NOT_FOUND` / unknown column | Wrong table or a schema-flavour mismatch | Which column; table/database config; live schema vs allowlist |
| Query cancelled: bytes scanned / data limit | Scan cap hit | Is the time filter on a real partition column? |
| `TimeoutError` / budget exhausted | Shared per-request query budget used up | Queries per route; result reuse |
| Stream `error` event with no function error | Upstream runtime failure mapped to a safe message | Runtime logs, runtime identifier, invoke permission |
| `INIT_START` runtime differs from the template | Deployment drift | **Fix the runtime before debugging anything else** on that function |
| Readiness probe `GET /` → 404 at cold start | Web adapter probing the root path | Usually benign; not the app route |
| Database connect timeout | Network path from function to database | DSN secret, TLS settings, firewall/security group, DNS, VPC attachment |

## 3. Write findings

Three labelled sections:
- **Observed**: log facts with counts and timestamps.
- **Code path**: the `path:line` the log maps to.
- **Hypotheses to test**: ordered, each with the read-only command or console check that would confirm or
  reject it. Give the human exact console steps (account, region, page, what to copy back).

Do not merge distinct failure signatures into one cause without evidence.

## 4. Never

- Propose enabling dev mode in a deployment, or disabling the origin check, the allow-list or the scan cap,
  to make an error go away.
- Run mutating cloud commands; hand console/CLI changes to the user as steps.
- Commit raw exports, emails, account IDs or ARNs. Update the local status doc with the redacted summary
  instead.
