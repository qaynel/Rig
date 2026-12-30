# 12 · Security

Security rules for systems built by agents, and for agents themselves. Two threat models apply at once:
the product's normal attackers (other tenants, the internet, malicious files), and the agent's own
mistakes (misunderstood instructions, hallucinated commands, prompt injection through data).

---

## 1. Agents and the cloud

### 1.1 Read-only by default
- Agent access to cloud accounts is **read-only**. No mutating SDK calls. No general-purpose SDK tool
  exposed to a model.
- **Humans deploy**, from a written runbook (`16`). Agents prepare the steps and hand them over.
- Agents do not run deployment commands (`sam deploy`, `cdk deploy`, `terraform apply`, `firebase deploy`,
  `aws cloudformation create-stack`, …), including "just this once".

### 1.2 Where the real boundary is
- **IAM is the boundary.** Agents run with credentials that cannot write. Product roles are least-privilege
  and tested (`§9`).
- **Branch protection is the boundary** for `main` and release branches.
- **Hooks are best-effort guardrails, not security boundaries.** A pre-tool hook that blocks mutating
  `aws`/`sam`/deploy commands catches accidents; a determined or confused agent can bypass a text parser
  through unusual quoting, wrappers or aliases. Document hooks as best-effort.

### 1.3 Designing guard hooks
- **Deny by default beats denylists.** A denylist parser can never be complete: WinOps' git-flow guard kept
  drawing bypass findings (abbreviated options, env/config injection, aliases, refspecs) until it was
  switched to deny-by-default: `git config` is read-only, `-c` keys are allowlisted, environment
  assignments of git config variables are blocked.
- **Inspect command position, not raw text**, so prose and `grep aws docs` pass but `aws s3 rm` doesn't.
  Inspect command substitutions, heredocs fed to a shell, and `bash -c` / `sh -c` / `eval` strings.
- **Know the dangerous "read" commands**: e.g. `aws athena start-query-execution` can run DDL and writes
  results to S3; `aws configure set` writes credentials. Block them.
- **A bypass is an explicit environment variable** set by the human launching the agent
  (`ALLOW_AWS_WRITES=1`), never something the agent can set mid-session.
- Hooks have tests.

## 2. Models never author executable queries

- **Never execute model-authored SQL**, shell or code against production data.
- Model requests become a **typed query AST** (fields, filters, group-by, period), compiled by code against
  an explicit **column allowlist**.
- The compiler rejects DDL, DML, comments and statement chaining, and binds all values.
- Deterministic product queries are fixed by the application; user filters are typed and bound.
- User-defined formulas run in a sandboxed expression evaluator, never `eval`/`exec`.
- AI-written analysis code runs only in an isolated sandbox over a snapshot (`§5`), never against the
  production database.

## 3. AI writes go through proposals

The AI never writes product data directly:

1. The AI's identity is a **delegated token** scoped to reading and filing proposals: scope name, the
   conversation id, and the user's tenant, user and role, with an expiry (e.g. 12 h), revoked with the
   user's session. Tenant and user come from the product's sign-in, never from the browser.
2. **A central guard** in the product refuses every write from that token except filing a proposal
   (proven: reads 200, saves/edits/deletes 403).
3. The proposal shows rows, before/after and the **policy check** result (company pricing policy,
   required approvers).
4. A human **approves (optionally edits) or rejects** with **their own session**.
5. The product **applies it through its own save path**, with a row-version check and policy re-check
   inside the transaction, and writes the **audit ledger** linked to the change set.
6. Change sets **expire**, support **undo**, and report applied/skipped rows and why.
7. Proposal ids are typed and target paths fixed, so a proposal cannot reach another endpoint.
8. Company-wide changes through the AI (policy, saved strategies, house notes) need an elevated role.
9. Proposals are visible to their owner only; forged outcomes are refused.

## 4. Authentication and request boundaries

### 4.1 Order of checks
1. **Origin proof** first: a shared-secret header injected by the CDN/edge (which overwrites any
   browser-supplied value), compared in **constant time**, before any authentication or database work.
2. **Authentication**: verify the token's signature, issuer, audience, expiry and, where relevant, that the
   email is verified.
3. **Authorisation**: an explicit allow-list or role check, against protected configuration the browser
   cannot change.
4. Every request is checked independently; a session endpoint gating the UI does not replace per-request
   checks.

### 4.2 Rules
- **No fail-open path.** A missing env var, an unreachable key server or a parse error denies.
- **Identity from the server**: tenant, user and role come from the verified token or session, never from
  request bodies or query strings.
- **Allow-lists over deny-lists**: explicit CORS origins, explicit email/domain allow-lists, explicit
  recipient lists for outbound email.
- **Throttling and concurrency limits** at the edge and on expensive functions, declared in IaC and tested.
- **Constant-time comparison** for every shared secret.
- **Short-lived tokens** with a stated TTL; revocation path documented.
- **DB-backed tokens for revocable links**: public upload links use a random token stored in the database
  (one-line revocation), with expiry, usage count and an access audit (IP, user agent, file hash), plus bot
  protection on the public page.

## 5. Sandboxing AI-generated code

When an AI feature runs code it wrote (analysis, charts, optimisation):
- **One isolated sandbox per conversation** (a microVM session or a container), never shared, never next
  to the service's secrets.
- **No network** (VPC mode with no route out, or `network_mode=none`) and **no cloud role**.
- Read-only root filesystem, non-root user, all capabilities dropped, CPU and memory caps.
- **Per-step time limits** (e.g. 120 s; 300 s for solvers and file builds); after each step, **kill every
  process the step started**.
- **Output cap** (e.g. 200 MB); output beyond it is discarded.
- **Read back only plain files from a fixed output folder**; refuse symlinks and special files.
- Idle sandboxes are stopped (e.g. 20 minutes) and have a maximum lifetime (e.g. 8 hours); they rebuild
  automatically from recorded loads and replayed steps.
- The sandbox sits behind one interface (`SandboxProvider`) so local (container) and cloud (microVM)
  runners are interchangeable and no tool knows which it talks to.
- Data enters the sandbox as a **snapshot of what the user can see**, built by the product with the user's
  tenant scope.

## 6. Untrusted input

### 6.1 Uploads
- Size limit (e.g. 25 MB) and per-user rate limit (e.g. 50 per day).
- **Zip-bomb check before parsing** (Office files are zip archives).
- **Parse in a child process** with memory and time caps (e.g. 1.5 GB / 90 s).
- Structural limits (e.g. at most 40 sheets, 400 columns, 12M cells per sheet).
- Bounded retention (e.g. 30 days).

### 6.2 Data rendered in the browser
- Escape all data rendered into HTML, including chart tooltips and labels.
- Downloads use safe headers (`Content-Disposition: attachment`, correct content type, `nosniff`).
- A content security policy restricts script, frame and connect sources to known origins.

### 6.3 Data inside AI context
- **Dashboard or page context passed to a model is data, not instructions.** The prompt says so; evals test
  it.
- Strip control characters and protocol markers (e.g. a block delimiter) from user input before it reaches
  the model or the stream.
- Bound prompt size.

## 7. Errors and logs

- Users see a plain message and a **reference id**; details go to the log (`05 §7.3`).
- Exception messages never leak internals into a streamed `error` frame.
- Structured request logs exclude authorization headers, tokens and request bodies.
- Log retention is set explicitly (e.g. 30 days).
- When writing incident findings into the repo, **redact** emails to labels (Identity A/B) and never commit
  raw log exports, account IDs or ARNs (`16 §6`).

## 8. Secret hygiene

- **Never commit** real account IDs, ARNs, bucket names, domains, emails, credentials, external IDs, tokens
  or DSNs. Use `.example` files and placeholders (`07 §3`).
- A **secret scan** runs in the **pre-commit hook** and in **CI / the architecture suite**.
- The scanner reads **only files git could commit** (`git ls-files --cached --others --exclude-standard`).
- **If the scanner flags a local file, gitignore the file. Never add a scanner exclusion for it.**
- `git commit --no-verify` (skips the scan) and `git add -f` (forces an ignored file in) are blocked by the
  git-flow hook.
- Agent tooling, local status docs and reference material stay untracked (`18 §6`).

## 9. Least-privilege IAM

- **Separate roles by job.** WinOps: the dashboard function has logging permissions only (no cloud data
  permissions at all); the collector role may only assume one cross-account read role; the cross-account
  role grants only the specific read actions the collector uses.
- **Cross-account trust requires an external ID** and names the exact principal ARN. Bootstrap trust (e.g.
  the account root) is short-lived and narrowed as soon as the real role exists.
- **No `*` resources** where a specific ARN is possible.
- **Tests assert each role's exact actions and resources** (`10 §6`).
- New permissions are a reviewed change with the guardrail reviewer.

## 10. Never weaken a control

- Never disable a hook, loosen a test, widen a policy, add `Bash(*)` / `git push:*` / `aws:*` to agent
  permissions, or add a scanner exclusion to get past a block.
- Never propose disabling the origin check, the allow-list, the scan cap or production mode to make an
  error go away.
- Fix the cause. If the rule is genuinely wrong, ask the user.
