# 00 · Principles

Every rule in this standard follows from one of these ten principles. When a situation is not covered by a
specific rule, reason from the principle. Each principle states the rule, why it exists, and what it looks
like in practice.

---

## 1. Code wins over documents

**Rule.** Source code, tests and infrastructure templates are the truth. When a document disagrees with
the code, the document is the bug. Fix it in the same change, or flag it.

**Why.** Docs lag code, always. In Bid & Tender the README and ARCHITECTURE doc still said "24 migrations
and 16 modules" when the code had 133 and ~45. An agent that trusted the doc would have looked for modules
that did not exist and missed most of the ones that did.

**In practice.**
- Trust the code for counts, module lists, column names, env var names, route lists and behaviour.
- Before you cite a doc as evidence, open the code it describes.
- When you change behaviour, update every doc, docstring and test name that describes the old behaviour.
- Use `path:line` citations so a stale claim is mechanically detectable (`18 §4`).

## 2. Evidence before claims

**Rule.** Nothing is "done", "fixed", "passing" or "working" until a command ran in this session and its
output said so. Quote the command and its result line.

**Why.** Agents are fluent. They can describe a fix that does not work, a test that was never run, or a
deployment that never happened, and it reads as true. The only defence is to tie every claim to observable
output.

**In practice.**
- "Tests pass" → `make test → 812 passed in 41.2s`.
- If a command could not run (no Docker, no credentials, no network), say so. Never substitute a guess.
- Label the kind of evidence: *code*, *local run* or *live* (`02 §2`).
- Fixture success is never evidence of live behaviour.

## 3. Challenge before building

**Rule.** Before implementing a suggestion, check that it is worth doing. "No change needed" is a valid
and welcome outcome.

**Why.** The cheapest code is code never written. A suggestion like "clean up the backend" can trigger days
of churn that make nothing better. A ten-minute assessment with evidence often shows the problem is
already solved, is tiny, or does not exist.

**In practice.** See `03-challenge-before-building.md`. The verdict is advice: an explicit user
instruction still gets built.

## 4. The smallest complete change

**Rule.** Finish every part the task needs: callers, tests, fixtures, config, docs. Add nothing it doesn't
need: no speculative options, abstractions or "for later" code.

**Why.** Two failure modes, both common with agents: the *incomplete* change (the function is fixed, but
three callers, a fixture and a doc still assume the old behaviour) and the *bloated* change (a new
abstraction layer, config option and plugin system for a one-line fix). Both cost review time and both
hide bugs.

**In practice.** See `04 §2`. Being lazy about the *solution* is good. Being lazy about the *change*
(skipping callers and tests) is a defect.

## 5. Fail closed

**Rule.** Production refuses to run when misconfigured. It never silently falls back to fixture data,
defaults, demo data or a weaker security mode.

**Why.** A dashboard that quietly serves fixture numbers in production looks fine and is completely
wrong. Executives act on it. A service that starts with the default shared secret is open to anyone who
read the source. Loud failure is always cheaper than silent wrongness.

**In practice.**
- One explicit environment switch; unknown values rejected at startup (`07 §1`).
- Default secrets refused outside development (`07 §3`).
- Fixture readers exist only as test doubles and are rejected in deployed environments (`06 §2`).
- An auth check that cannot complete denies; it never allows.

## 6. A missing value is not zero

**Rule.** When data is absent, unknown or unmapped, keep it, label it and count it. Never show it as zero,
and never drop it.

**Why.** "Budget: $0" and "Budget: not connected" lead to opposite decisions. Dropping untagged costs
makes the per-product numbers add up to less than the total, and someone will "find" the missing money
later. Guessing a city name from a messy address poisons reference data for every future upload.

**In practice.** See `08 §2`. Unknown buckets ("Unallocated", "Untagged") are first-class rows with
their share shown. Normalisation matches reference data or leaves the field blank.

## 7. One basis per number, reconciled

**Rule.** Every figure has exactly one definition (source, metric, unit, period). Parts add up to their
total within a stated tolerance, and code enforces it.

**Why.** If the dashboard says $41,200 and the chat says $40,900 for "last month", trust in both dies.
Usually both are "right" with different metrics (net vs. gross, amortised vs. unblended, calendar month
vs. rolling 30 days). The fix is one canonical basis and a gate that fails the request if parts don't
reconcile.

**In practice.** See `08 §3`. Estimates are shown separately from billed figures and never added into
them.

## 8. Least privilege, humans in the loop

**Rule.** Agents and AI features get the narrowest access that does the job: read-only by default. Humans
deploy, approve writes and merge to protected branches.

**Why.** An agent with write access to the cloud account, the production database or `main` will
eventually use it wrongly, through a misunderstanding, a prompt injection or a hallucinated command. The
blast radius of a read-only mistake is a wrong answer. The blast radius of a write mistake can be
unbounded.

**In practice.**
- Agent cloud access is read-only, enforced by IAM, with hooks as a second line (`12 §1`).
- AI features file proposals; a human approves with their own session; the product's own save path applies
  them (`13 §4`).
- The user merges to `main` and release branches (`14 §1`).

## 9. Never weaken a control to get past a block

**Rule.** When a hook, test, policy, scanner or reviewer blocks you, fix the cause. Never disable, loosen,
skip or exclude your way past it. If the control is genuinely wrong, ask the user.

**Why.** Every control exists because something went wrong without it. "Temporarily" adding a scanner
exclusion, `--no-verify`, `Bash(*)` permission, `*` IAM resource or `DEV_MODE=true` in production is how
incidents start. Agents under pressure to finish are especially prone to this.

**In practice.**
- Secret scanner flags a local file → gitignore the file. Never add a scanner exclusion (`12 §8`).
- Test fails → fix the code or, if the test is wrong, fix the test *and explain why* in the PR.
- Production 403 → find out which check failed. Never propose disabling the origin check or allow-list.

## 10. Keep the harness true

**Rule.** Agent instructions (`CLAUDE.md`, rules, skills, reviewer agents, hooks) are code. They are
tested, reviewed, kept current and pruned. A false instruction is a bug.

**Why.** A harness lets a lower-effort model work as well as a stronger one, *if* its paths, commands and
traps are exact and true. A stale harness is worse than none: it sends agents to files that moved and
commands that no longer exist, confidently.

**In practice.** See `18-agent-harness.md`. A drift checker verifies every cited path and command at
session start. An evolution loop at session end records lessons, graduates recurring ones into rules, and
deletes what is false.
