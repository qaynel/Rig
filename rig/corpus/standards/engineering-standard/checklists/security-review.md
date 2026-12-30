# Checklist: security review

Use for any change to auth, IAM, handlers, AI scopes, uploads, sandboxes or secrets, and as the
independent review before an AI feature reaches pre-production (`11 §4`, `12`). Attack-test each fix.

## Identity and access
- [ ] Origin proof first, constant-time compare, before auth or DB work.
- [ ] Token signature, issuer, audience, expiry, verified identity checked.
- [ ] Allow-list / role check against protected config the browser cannot change.
- [ ] Tenant, user and role from the verified token/session, never the request body.
- [ ] Every request checked independently; no fail-open path on missing config or key-server errors.
- [ ] Short-lived tokens; revocation path; revocable links are DB-backed with expiry, usage count, audit.

## Authorisation of writes
- [ ] AI identity limited to reads and proposals; central guard refuses all other writes (test: reads 200,
      writes 403).
- [ ] Proposals applied only by the product, with the approver's session, version check and policy re-check
      in the transaction; audit ledger linked.
- [ ] Proposal ids typed and paths fixed; cannot reach other endpoints.
- [ ] Company-wide settings need elevated roles; proposals visible to their owner only; forged outcomes
      refused.

## Queries and code execution
- [ ] No model-authored SQL; typed AST + allowlist; DDL/DML/comments/chaining rejected; values bound.
- [ ] User formulas in a sandboxed evaluator; no `eval`/`exec`.
- [ ] AI code only in a sandbox: no network, no role, read-only root, non-root, caps dropped, CPU/memory
      caps, per-step time limit, processes killed after each step, output cap, plain files only from a
      fixed folder.

## Untrusted input
- [ ] Upload size and rate limits; zip-bomb check before parsing; child-process parse with memory/time
      caps; structural limits; retention.
- [ ] All data escaped when rendered (including chart tooltips); safe download headers; CSP set.
- [ ] Control characters and protocol markers stripped before model/stream; prompt size bounded.
- [ ] API client refuses path traversal.

## Secrets and logs
- [ ] No real identifiers or secrets in committable files; secret scan clean.
- [ ] Production refuses default secrets; secrets separated by purpose.
- [ ] Logs exclude auth headers, tokens and bodies; users see a reference id; retention set.

## Infrastructure
- [ ] Least-privilege roles; no `*` resources; cross-account trust with external ID and exact principal.
- [ ] Throttling and concurrency limits in IaC; tests assert them.
- [ ] Explicit CORS origin(s); outbound email allow-list.
- [ ] Dev-only infrastructure absent from deployed templates.

## Agent tooling
- [ ] No broad agent permissions added; guard hooks not weakened; hook tests pass.
