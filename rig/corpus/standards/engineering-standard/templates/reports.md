# Report templates

Copy the block you need. Every bracketed field is filled with evidence, not intent.

---

## Final report (agent → user)  — `02 §4.1`

```
<Outcome: one or two plain sentences. What is now true for the user.>

Verified
- <claim> — `<command>` → <result line>                         (local run)
- <claim> — <path:line>                                          (code)
- <reviewer> → <verdict>; <findings addressed / accepted with reason>

Not verified
- <what> — <why: needs live environment / Docker / credentials / a human>

Skipped on purpose
- <what was deliberately not built, in one line>

Risk and rollback: <one line>

Decision needed: <the one question, with your recommendation and its tradeoff> | none
```

---

## PR body  — `14 §3.2`

```markdown
## What
- <behaviour that changed>
- <files that matter>

## Why
<plan file and task number, or the user goal. Assessment verdict if it began as a suggestion.>

## Evidence
- `<fast check>` → <summary line>
- `<full suite>` → <summary line>
- `<area command>` → <summary line>
- verifier: <VERIFIED / PARTIALLY VERIFIED — findings addressed>
- <domain reviewer>: <verdict>

## Not verified
- <e.g. live database not exercised; staging not deployed; e2e needs credentials>
```

---

## Merge note — "Why this pull request is being merged"  — `14 §4`

```markdown
### Why this pull request is being merged
- **Goal served:** <plan task / user goal>
- **Evidence:** <commands and result lines; reviewer verdicts>
- **Automated checks:** `gh pr checks` reported <N> passing.
  — or —
  No automated checks ran: CI (`<workflow file>`) only triggers on PRs into `<branches>`. Merged on local
  evidence instead: `<fast check>` → <line>; `<area tests>` → <line>; `<reviewer>` → <verdict>.
- **Risk and rollback:** <what could break>; `git revert -m 1 <merge sha>` undoes it.
- **Follow-ups:** <none / issue or plan task>
```

---

## Verification report (verify skill)  — `02 §4.2`

```
Verified
- <claim> — <command> → <result, e.g. "214 passed">
Not verified
- <claim> — <why: needs live AWS / Docker / human>
Evidence type: code | local run | live
Reviewer findings: <addressed / accepted with reason / none>
```

---

## Verifier report  — `11 §2.3`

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

---

## Proposal assessment  — `03 §3`

```
Verdict: WORTH DOING | SMALLER VERSION | NOT WORTH IT | NO CHANGE NEEDED
Evidence
- <claim> — <path:line or command and its output>
Cost vs. buy
- <files/tests/risk> vs <benefit>
Recommendation (one line)
- <what to do, or not do, and why>
Not checked
- <what, and why>
```

---

## Live-incident findings  — `16 §6.3`

```
Scope: <files received, time window, timezone, deployed revision if known>

Observed
- <log fact with count and timestamps>
- <counts reconcile: N START = N END = N REPORT>

Code path
- <signature> → <path:line> (<function>)

Hypotheses to test (ordered)
1. <hypothesis> — check: <read-only command or console step> — confirms if <…>, rejects if <…>
2. …

Not concluded
- <what the sample is too small or too narrow to show>
```

---

## Progress update (mid-task)  — `02 §4.4`

```
<What I'm doing now, in a few words.> Next: <what comes after>.
```
