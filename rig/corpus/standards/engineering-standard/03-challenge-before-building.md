# 03 · Challenge before building

Before implementing a suggestion (a new feature, a cleanup, a refactor, a new metric, a dependency
upgrade), check that it is worth doing. This is the single highest-leverage habit in this standard: it
prevents more wasted work than any test.

---

## 1. When this applies

| Applies | Does not apply |
|---|---|
| "Should we clean up the backend?" | "Rename `foo` to `bar` in `x.py`." |
| "Add a metric for X." | "Fix the failing test in `test_y.py`." |
| "Refactor the ingestion pipeline." | A task with an approved plan and a named step. |
| "Upgrade to framework v5." | A user who has already heard the assessment and said "build it anyway". |
| "We should add caching." | |

When in doubt, do a short assessment. It costs minutes.

## 2. The assessment, step by step

Do this read-only. Do not edit files, install anything, or run state-changing commands.

### Step 1: Restate the proposal and its problem
One sentence each: what is proposed, and what concrete problem it solves.
- If there is no concrete problem ("it would be cleaner"), say so. That is a finding.

### Step 2: Test the premise against code and data
Use read-only evidence:
```bash
grep -rn "<symbol>" <dirs>             # does the thing exist? how widely is it used?
git log --oneline -20 -- <path>        # is it already being worked on? recently changed?
git diff --stat <base>...HEAD          # is it already done on this branch?
wc -l <files>                          # how big is it really?
<test runner> <path> -q                # is it already tested? does it pass?
```
Answer:
- Does the claimed problem exist?
- Is it already done, already covered by a test, or frozen compatibility code that should not change?
- Does the data support the proposed metric (is there a source, with the needed coverage)?

### Step 3: Cost versus benefit
- **Cost:** files and tests touched, risk to guardrails (read-only access, one number basis, deterministic
  paths, fail-closed config), upkeep added, review load.
- **Benefit:** what a user, executive or developer concretely gains.

### Step 4: Find the smaller version
- Is there a one-file or doc-only change that gets most of the value?
- Can it wait for planned scope that would do it anyway?
- Can it be a test or an invariant instead of new code?

### Step 5: Verdict
One of:

| Verdict | Meaning |
|---|---|
| `WORTH DOING` | The problem is real, the proposal is the right size, go ahead. |
| `SMALLER VERSION` | The problem is real but a smaller change gets most of the value. Describe it. |
| `NOT WORTH IT` | Costs exceed benefits, or it conflicts with a guardrail or planned scope. |
| `NO CHANGE NEEDED` | The problem does not exist, or is already solved. |

## 3. Report format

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

Every claim needs a `path:line` or a command you ran. Do not pad a weak proposal into a plan; do not reject
a proposal without evidence.

## 4. The verdict is advice

If the user hears the assessment and still wants the work, build it as instructed, at full standard. The
assessment never overrides an explicit instruction. Record the verdict in the PR's *Why* section so the
decision is visible later.

## 5. Delegating the assessment

The `proposal-assessor` agent (`agents/proposal-assessor.md`) does this read-only and returns the report
above. Give it the proposal and the area of the repo it touches. Or do the same work yourself.

## 6. Examples

**"Does the backend need cleanup?"**
- Evidence: `make check` green; lint and types clean; no TODOs in hot paths; the "messy" module is frozen
  compatibility code with its own contract tests.
- Verdict: `NO CHANGE NEEDED`. Recommendation: leave it; delete the frozen module when its replacement ships.

**"Add a developer-contribution metric to the dashboard."**
- Evidence: no collector exists; the source (GitHub API) gives commits but not attribution to products;
  product mapping undefined.
- Verdict: `SMALLER VERSION`: first write the metric contract (`templates/metric-contract.md`) and product
  mapping; build the collector after the mapping is agreed.

**"Upgrade the agent framework to the next major version."**
- Evidence: exact pins in `pyproject.toml` with the comment "upgrades go through the evaluation sets";
  the eval suite makes real, billed model calls (Winnie's 30-question suite cost about USD 3–5 per run).
- Verdict: `WORTH DOING` only as its own change, gated on the full eval suite passing (`13 §9`).
