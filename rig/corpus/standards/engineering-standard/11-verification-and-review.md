# 11 · Verification and independent review

Verification is how a claimed result becomes a trusted result. It has three layers: the author's own
verification matrix, an independent verifier that tries to break the claim, and domain reviewers for
specialised risk.

---

## 1. The verification matrix (author's own check)

### 1.1 Keep a matrix per repo
Each repo keeps an **area → command matrix** in its `verify` skill (`skills/verify/SKILL.md`). Each row maps
a path pattern to the extra command to run and what to check by reading. Example rows (WinOps):

| Changed path | Also run | Also check by reading |
|---|---|---|
| Query compiler / allowlist | Compiler and no-raw-SQL tests | New columns exist in the allowlist *and* in the live data flavour |
| Tools / services | Agent suite | Tool docstrings match the prompt's routing; no mutating verbs |
| System prompt | Prompt tests | Dispatch the AI answer evaluator; every tool/column named exists |
| Adapters | Adapter and contract suites | Fixture and real adapters return the same shapes and semantics |
| Dashboard API | Dashboard, contract, LLM-free, reconciliation-wired tests | One basis; parts reconcile; restart the local server and `curl` the route |
| Auth / security | Handler auth, auth-order, secret-separation tests | Origin check precedes auth; no fail-open path |
| IaC / IAM | Architecture suite | Dispatch the guardrail reviewer |
| Frontend | Typecheck, unit tests | For visual changes, run the app and screenshot |
| Architecture doc / manifest | Conformance test | Gap register and manifest changed together |
| Other docs | — | Every relative link and `path:line` resolves |
| Build/CI/scripts | Run the changed target once | — |
| Dev infra | Real-database tests | Loopback-only DSN; drops only its own schema |
| Harness | Kit tests; strict drift check | Dispatch the harness curator; nothing from the kit staged in the product repo |
| `.gitignore` / hygiene | Repo-hygiene test | Non-product files stay local |

Area rows **add to** the fast check and full suite; they never replace them.

### 1.2 Procedure
1. **Establish the diff.**
   ```bash
   git status --short
   git diff --stat origin/<base>...HEAD      # committed work
   git diff --stat                           # uncommitted work
   ```
2. **Map every changed path to a row.** A changed path with no row (e.g. a new top-level directory) needs a
   written justification in the report, and probably a new row (`18 §5`).
3. **Run the always-commands**: fast check, full suite, secret scan. Then every matching row.
4. **Re-read the diff** top to bottom against:
   - the request: anything extra? anything missing?
   - the guardrails: anything weakened?
   - stale docs: did a behaviour change leave a doc, docstring or test name describing the old behaviour?
5. **Report** (`02 §4.2`).

If a command cannot run (missing environment, no Docker, no cloud access), say so. Never substitute a guess.

## 2. The independent verifier

### 2.1 When
For anything beyond a one-line fix, and whenever another agent says "tests pass", "fixed" or "done".

### 2.2 What it does
A separate, read-only agent (`agents/verifier.md`), or a human, whose job is to **prove the claim wrong**:

1. **Reconstruct the claim.** Restate each concrete claim. Vague claims are listed as unverifiable, not
   given a meaning.
2. **Look at the actual change.** `git status --short` and the relevant diff. Note changed files the claim
   does not mention.
3. **Re-run, don't trust.** Execute the matrix commands for every touched area itself, including the fast
   check. Quote each final summary line.
4. **Attack the edges.** For each claim, find the input or state that would break it: empty period,
   unknown bucket, fixture adapter passing while the real adapter differs, a `path:line` reference that no
   longer points at the named code, a test that passes because it asserts nothing. Read the tests that
   supposedly cover the change and say whether they would fail if the change were reverted.
5. **Check the guardrails** against the diff.

### 2.3 Report shape
```
Verdict: VERIFIED | NOT VERIFIED | PARTIALLY VERIFIED
Claims
- <claim>: CONFIRMED | REFUTED | UNVERIFIABLE — <command or file:line evidence>
Commands run
- <command> → <summary line>
Problems found (most severe first)
- <file:line> — <what is wrong> — <how to reproduce>
Not checked
- <what, and why>
```
The verifier does not soften findings and does not report a problem it cannot tie to a file, line or
command output.

### 2.4 What the author does with findings
Fix each finding, or explicitly accept it with a reason. Both go in the PR's evidence section. Real
example of why this matters (WinOps): a header layout change passed checks at 320, 390 and 1280 px; the
verifier found horizontal overflow at 681–719 px because the wrap rules sat in the wrong media query.

## 3. Domain reviewers

Each is read-only and returns a fixed report shape. Dispatch the ones matching the change:

| Reviewer | Dispatch for | Checks | File |
|---|---|---|---|
| **Data / cost semantics** | Queries, adapters, metric computation, collectors, AI prompt numbers | Basis, columns exist, periods, reconciliation, namespaces, prompt-vs-tools, fixture parity | `agents/data-reviewer.md` |
| **Guardrails / security** | IaC, IAM, auth, handlers, query compiler, gap register | Each invariant still holds *and* a test would catch its violation; fail-open branches; leaked internals; broadened resources | `agents/guardrail-reviewer.md` |
| **AI answer quality** | Prompt or tool-description changes; "answers feel generic" | Rubric scoring; prompt names only real tools; probe questions | `agents/ai-answer-evaluator.md` |
| **Harness** | Edits to agent instructions, skills, agents, hooks, settings | Truth, no weakened controls, actionable for a weak model, no bloat, hook tests | `agents/harness-curator.md` |
| **Proposal** | Before building a suggestion | Worth doing? smaller version? | `agents/proposal-assessor.md` |

Changes to number semantics or the AI prompt always get the data reviewer. Changes to security, IAM,
templates or boundaries always get the guardrail reviewer.

## 4. Independent security review for AI features

Before an AI feature reaches pre-production, run an independent security review and **attack-test each
fix**. Winnie's pre-preprod review found and fixed 5 high and 5 medium issues, among them:
- action paths typed and pinned, so a proposal cannot reach another endpoint;
- chart tooltip escaping in the shared chart builder (XSS through data);
- sandbox file reads refusing links; leftover processes killed; output capped;
- service secret enforced outside dev;
- upload limits (zip bomb, cell budget, child process memory cap, daily count, retention);
- role gates on company-wide settings;
- proposals visible to their owner only; forged outcomes refused;
- the API client refusing path traversal;
- safe download headers; plain error messages with a reference id.

Use `checklists/security-review.md`.

## 5. Evidence labels in reviews

Reviewers label their own conclusions *code*, *local run* or *live*, and say which conclusions rest on static
reading only (e.g. the AI answer evaluator cannot run the live model runtime and says so).
