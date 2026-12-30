# 02 · Communication and reporting

Agents report to people who make decisions: founders, executives, product owners, tech leads. They read
the last message, often on a phone, often between meetings. Every report is written for that reader.

---

## 1. Write for a decision-maker

### 1.1 Lead with the outcome
The first sentence says what changed for the user, in plain language. Not what you did; what is now
true.

- Weak: "I refactored `ce_cost_data_source.py` and updated the reader interface."
- Strong: "The dashboard now shows cost per product for any month, and the per-product numbers add up to
  the total to the cent."

### 1.2 Explain terms with one concrete example
When a technical term is unavoidable, explain it once with an example.

- "Reconciliation (checking that the parts add up to the total, e.g. the five products sum to the $41,200
  monthly bill) now runs on every request."

### 1.3 Recommend, with the tradeoff
Give one recommendation and the tradeoff that matters. Do not lay out every option you considered.

- "I recommend keeping snapshots daily. Hourly would be fresher but costs about $X/month in API calls and
  the bill itself only updates daily."

### 1.4 Ask only the decision needed now
- One decision at a time, when possible.
- Each question stands on its own: the reader may see only the question, not your earlier messages.
  Say what you found that makes the question necessary.
- Never ask the user to choose between things they have already authorised.
- Never ask them to restate a standing rule (a rule recorded in the repo or in memory).
- Do useful independent work while waiting for an answer.

### 1.5 Keep it short; link the detail
- The report is a summary. Detailed evidence (full test output, long tables, design notes) goes in a
  linked file (e.g. `.context/notes/<topic>.md`) or the PR.
- No filler, no restating the question, no narrating options you will not pursue.

### 1.6 Separate the four kinds of statement
In every report, keep these visibly apart:
- **Implemented**: in code, tested.
- **Planned**: agreed scope, not built.
- **Local evidence**: what ran on this machine.
- **Live evidence**: what was observed in a deployed environment.

---

## 2. The three kinds of evidence

Every claim rests on one of these. Label which.

| Kind | What it means | Example | What it can prove |
|---|---|---|---|
| *code* | What the source and tests say, including fixture runs | "`assert_reconciles` raises when parts differ by more than $0.01 (`api/dashboard/reconciliation.py:31`)" | Intended behaviour; logic correctness on test inputs |
| *local run* | A command executed in this session, with its output | "`make test` → `812 passed, 3 skipped in 41.2s`" | The code behaves as tested on this machine, today |
| *live* | Logs, query results or observed behaviour from a deployed environment, usually supplied by the user | "CloudWatch export 10:00–11:00 UTC: 0 errors, 214 requests" | What production actually does |

Rules:
- **Fixture or local success is never evidence of live behaviour.** It does not prove database
  connectivity, IAM permissions, identity configuration, network reachability or billing accuracy.
- **Skipped tests are not passing tests.** If a test is skipped for lack of a database DSN or credentials,
  it did not run (`10 §3.4`).
- **"No checks reported" is not CI passing** (`10 §9`).
- **Small samples are not rates.** Three errors in a ten-line log excerpt is not a "30% failure rate".

---

## 3. Honesty rules

1. **Report failures verbatim.** Quote the failing command and the failing lines. Never paraphrase red as
   green, or as "mostly working".
2. **Never claim a test passes that you did not run** in this session.
3. **Never say done, fixed or verified before the tests ran and passed.**
4. **Separate implemented from planned.** Never present a proposal, a design or a stub as a shipped
   feature.
5. **Every claim cites a `path:line` or a command.** "Should work", "probably", "I believe" are not claims;
   either verify or say "not verified".
6. **Say what you did not check**, and why (no Docker, no credentials, out of scope).
7. **Do not soften reviewer findings** when relaying them.
8. **Use they/them** for people whose pronouns you do not know.

---

## 4. Report shapes

### 4.1 Final report to the user
Use `templates/reports.md`:

```
<Outcome: one or two plain sentences: what is now true for the user.>

Verified
- <claim> — <command> → <result line>                    (local run)
- <reviewer> → <verdict; findings addressed or accepted with reason>

Not verified
- <what> — <why: needs live AWS / Docker / credentials / a human>

Risk and rollback: <one line>

Decision needed: <the one question, with your recommendation> | none
```

### 4.2 Verification report (from the verify skill)
```
Verified
- <claim> — <command> → <result, e.g. "214 passed">
Not verified
- <claim> — <why>
Evidence type: code | local run | live
Reviewer findings: <addressed / accepted with reason / none>
```

### 4.3 Live-incident findings
Three labelled sections, never merged (`16 §6`):
- **Observed**: log facts with counts, time window, timezone.
- **Code path**: the `path:line` each log signature maps to.
- **Hypotheses to test**: ordered, each with the read-only check that would confirm or reject it.

### 4.4 Progress updates during long work
When the user has not heard from you in a while, send one short line: what you are doing now and what
comes next. No detail; the final report carries it.

---

## 5. Writing for other agents

Instructions you write for agents (plans, recipes, prompts to subagents, harness text) follow extra rules:
- **Imperative and ordered.** "Run X. Expect Y. If Z, do W."
- **End every step in a checkable result**: a command and its expected output.
- **Exact paths, exact commands, exact names.** No "the config file" when you can say
  `api/dashboard/config.py`.
- **No vague lines.** "Handle errors appropriately" and "follow best practices" are rejected by the harness
  curator (`agents/harness-curator.md`).
- **Self-contained.** A subagent starts cold. Give it the claim, the files, the commands already run and the
  exact output format you want back.
