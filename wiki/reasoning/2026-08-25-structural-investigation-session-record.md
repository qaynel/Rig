---
date: 2026-08-25
source: agent
topics: testing-strategy, review-receipts, host-and-ci-coverage, distribution-and-release, agent-working-conventions, enforcement-and-git-dispatch-wiring
decisions:
---

Session record for the structural-nondeterminism investigation of 2026-08-25 —
the whole arc in one place, because the individual traces each capture one pass
and none of them carries the sequence, the owner's questions as asked, or the
three points where the analysis corrected itself.

The five substantive traces this session produced, in order:

1. [[2026-08-25-structural-nondeterminism-root-cause]] — four generators
2. [[2026-08-25-why-each-pass-finds-new-issues]] — the exponent
3. [[2026-08-25-escaping-the-quadratic]] — the principles and the exit criterion
4. [[2026-08-25-semantic-model-assessment]] — first outside analysis assessed
5. [[2026-08-25-prev5-classification-and-migration-pattern]] — second outside
   analysis assessed, plus the pre-v5 classification run

Two outside documents held verbatim under `sources/reference/`:
[`normalized-semantic-architecture.raw.md`](../sources/reference/normalized-semantic-architecture.raw.md)
and
[`branch-by-abstraction-migration.raw.md`](../sources/reference/branch-by-abstraction-migration.raw.md).

Six tickets raised ([[RIG-130]]–[[RIG-134]]) and five amended.

---

## The question, as the owner asked it

**Opening (paraphrased close to verbatim):**

> Look at the wiki, the historical reasoning traces, the tickets which have been
> resolved, and the code structure, and see if there's a recurring sort of wall
> we are hitting. After every review we are finding new bugs. There's no sense of
> determinism in the entire product — every review seems to prop up new bugs.
> Why is that? Check if it is because of how we are implementing things. There
> are tickets in backlog which were a result of code review; update or expand
> their context, or if they are genuinely separate issues raise new ones. Look at
> it in a way of systems architecture.

**Sharpened, after the first pass:**

> Go through the git trace. Why does one pass not surface all the issues? One or
> two passes is all right, but for every pass there is a new issue that crops up.
> Why is that? There must be some structural issue. I feel we're in a rut right
> now. This is the symptom of an unstable probabilistic system.

**Third:**

> Do you suggest anything structurally we can change so that any other changes we
> introduce further on do not crop up new issues down the line? Is there an
> established principle to do that? There's got to be some way to get out of this
> quadratic sort of mess — otherwise we'll be stuck in an infinite loop where we
> are fixing issues and new issues are being cropped up. We've got to investigate
> how we are going to resolve this so that we come to a close.

Then two outside architectural analyses supplied for consideration.

---

## Pass 1 — four generators

Read the board, `status.md`, the branch-review snapshot, the round-3 finding map,
the round-2 findings, the first-attempt retrospective, the test helpers, the
oracle, the caller-graph test, `mcp-hosts.js`, `host-capabilities.js`,
`review-receipt.js`, `check-rule-copies.js`, `check-versions.js`, and the seven
receipts.

Conclusion — four things generate work faster than review closes it:

- All 68 signed acceptance cases bind at the direct-require seam via
  `api(file, name)`; only 5 of 65 oracle tests reach the shipping path; the file
  is byte-pinned so the check surface cannot grow while `rig/lib` does.
- Every previous fix for the loop was a weaker proxy: inventory → behaviour →
  "has a production caller." Rung 3 was live.
- `review-receipt.js` keeps no finding memory.
- 19 hosts × 5 axes of unverified vendor claims, zero first wires.

Raised [[RIG-130]] (review memory) and [[RIG-131]] (Done = named green test).

---

## Pass 2 — the exponent, and correction #1

The owner's "go through the git trace" produced the mechanism pass 1 missed.

**Correction #1 — the pool is not static.** Pass 1 said reviews sample a large
*static* pool. Measured, it is **quadratic and grows with every fix**.

Every finding ever received has the grammar *"§X says A, §Y says B."*
Consistency belongs to a **pair**. ~124 addressable anchors ⇒ ~7,600 pairs;
2–8 findings per pass; six rounds covered ~0.4%.

The receipt anchors prove it — the same sections recur paired with *different*
partners: §8.4 in rounds 3 and 5; §5.7 / §8.9 / §11.3 in 4 and 5; §13 four times
in round 5 and again in 6; §1 in 3, 4 and 5.

Git archaeology: the second uninstaller has been in the tree since **July 2026**,
through every review. Two round-3 findings were introduced by commits that were
*themselves fixes* — `192f35e` "Unify MCP renderer dispositions" (added a third
MCP table) and `35fc852` (RIG-107, printed a sequence with no producer).

60 tracked files have a byte-identical twin. The standing response to duplication
has always been "add a guard" — O(1) against an O(N²) pool. `check-rule-copies.js`
carries the correct fix in a comment and does not do it.

Also corrected in passing: 6 of the 7 receipts are **specification** reviews, not
code reviews.

Raised [[RIG-132]].

---

## Pass 3 — principles and the exit criterion

The escape is not on the review side: more passes sample; a better reviewer buys
a constant factor against 7,600; a *deterministic* reviewer samples the same
0.4% forever.

Four established principles: DRY as actually stated (a single authoritative
representation of *knowledge*, satisfied by **generation**, not comparison);
make illegal states unrepresentable; the narrow waist (M×N agreements → M+N
conformances); correct-by-construction plus a ratchet.

**The decisive in-repo evidence:** `scripts/build-openclaw-skills.js` and
`scripts/build-review-doctrine.js` already run generate-then-verify and say so in
their headers ("so the ruleset never drifts", "can never drift"). **Neither has
ever produced a review finding.** All findings come from the ten facts handled by
comparison guards or nothing.

Four defect classes, four terminating moves — duplicated fact → generate;
miswired module → one property over the shipping path; false Done → bind to a
named green test; unverified vendor claim → a first wire, because review cannot
close those under any budget.

Raised [[RIG-133]] (the signature freezes 68 samples, not properties).

---

## Assessment 1 — semantic model, and correction #2

The owner supplied an outside analysis: *canonical semantic model + generated
projections + narrow waist + architectural fitness functions.*

**Correction #2 — "one home per fact" was the wrong goal, and this repo proves
it.** `REGISTRY` already *is* a single source of truth. `mcp-hosts.js` derives
`MCP_HOSTS` from it with the overrides applied; the catalogue path reads the same
raw rows and applies none. One home, two interpretations, gate green throughout.
Single-source-of-truth was satisfied the entire time the paths disagreed.

What must be single is the **authority for the meaning**. Consumers take the
interpreted result, never the raw row.

Accepted four points: the semantic model correction; contract conformance beats
reachability (my "reachability property" was rung 2 of this project's own proxy
ladder — green today while the divergence was live); provenance as a modelled
enum (`verified | unsupported | unknown` + receipt) so over-claiming is
unrepresentable in generated docs; and that the review metric is a **confidence
criterion**, not the definition of done — promoting it repeats the clean-pass
error one level up.

Declined two: seven numbered fitness functions plus a name for an unbuilt
architecture (the retrospective names over-engineered governance and
mechanism-before-leaf among the five past mistakes — take **two** fitness
functions, write the rest as ordinary tests, don't name it); and RIG-131 fourth
(it is what stops 132/133/125 from being marked Done in agent prose — the exact
mechanism behind RIG-104/105/107).

---

## Assessment 2 — Branch by Abstraction, and correction #3

Second outside analysis, answering the before-or-after-v5.0.0 question: ship
v5.0.0 behind a ratchet, migrate the spine in v5.1 as **Branch by Abstraction /
Parallel Change** (Expand → Migrate → Contract).

It dissolves the question. My framing assumed "after" meant a big-bang v5.1; the
pattern keeps the system releasable at **every commit** of the migration — which
matters here because bulk authoring is one of the five named past mistakes.

Took verbatim: *"Consumers may consume semantic results, but may not
independently interpret semantic inputs."* Better than "one authority for the
meaning" because it is a prohibition on a consumer, which a fitness function can
check.

**Its release-blocking exception was run.** Result splits:

**Correction #3 — `materializeSelectedHosts` ships nothing.**

```
$ grep -rn "materializeSelectedHosts" rig scripts hooks tests bin
rig/lib/host-capabilities.js:327   (definition)
rig/lib/host-capabilities.js:362   (export)
tests/advanced-hosts.test.js:90
tests/advanced-oracle.test.js:351
```

Zero production callers. The live write path honours all three overrides —
verified by execution:

```
auto-write hosts: claude, codex, vscode-codex, cursor, copilot, copilot-cli,
                  kiro, opencode, openclaw, gemini, devin, swival, codewhale
antigravity {"disposition":"repo","autoWrite":false,...} renderer:false AUTO:false
codewhale   {"disposition":"user_global","autoWrite":true,
             "file":".codewhale/mcp.json"} renderer:true AUTO:true
pi          {"disposition":"unsupported","autoWrite":false,
             "file":".omp/mcp.json"} renderer:false AUTO:false
```

Earlier passes named this function as the live shipped divergence and called
RIG-104's Done claim "false in shipped code." Overstated for that function.

**But the divergence does ship — through `contractFor`:**

```
rig/materialize.js
  → lib/cli-advanced.js  runAdvanced
    → lib/apply.js       applyPlan            (:197)
      → materializeHostAdapters               (:435)
        → contractFor    (host-capabilities.js:223)
          → writes .rig/host-contracts/<host>/<axis>.json  into the user's repo
```

`rig apply` is user-invoked (`rig/bootstrap.sh:131`). Antigravity's emitted
descriptor advertises `config_scope: repo` at `.agents/mcp_config.json`,
contradicting RIG-105's owner-approved manual-only decision. **Release blocker**
— [[RIG-134]] 134.1. RIG-104's unification claim is still unmet; the unmet half
is the descriptor path, not the write path.

**And the sharpest finding of the session:** `tests/advanced-oracle.test.js:351`
— one of the **68 byte-pinned signed cases** — tests `materializeSelectedHosts`,
which nothing calls, while `contractFor`, which writes into user repositories,
carries **no signed case at all**. The signature is spending a capped,
ceremony-gated coverage budget certifying dead code.

Two implementation corrections to the migration plan: the pre-v5 ratchet cannot
reference `HostContract` (it arrives a phase later) — use a grandfathered
allowlist of modules permitted to read raw registry fields, which may only shrink
and which doubles as the migration's progress bar; and the debt inventory must
*be* that allowlist, not a second artefact.

Raised [[RIG-134]].

---

## Where it landed

**Sequence:** [[RIG-134]] (pre-v5 gate) → [[RIG-131]] → **ship v5.0.0** →
[[RIG-132]] → [[RIG-133]] → [[RIG-125]] → 126/127/128, with [[RIG-130]] alongside
and [[RIG-129]] in parallel.

**Pre-v5 conditions:** RIG-131 lands; the raw-field allowlist ratchet lands; the
allowlist is the committed debt inventory with its count printed; every known
finding tagged `debt` or `v5-observable` and the observable ones fixed or their
claims downgraded (134.1 currently unfixed); no semantic-model runtime enters
target repositories.

**Exit criterion**, replacing "the last review came back clean": completion is
the conjunction of the structural conditions — one authority per semantic fact,
all projections generated, the two fitness functions passing, signed properties
enumerating over the current model, every Done claim resolving to executable
evidence, every external claim carrying evidence or downgraded. Two clean
independent rounds is corroboration on top, never the definition.

**Open decision at session end:** approve RIG-134 as a hard pre-v5 gate — 134.1
fixed *and* every remaining RIG-126/127/128/129 finding tagged — or fix only
134.1 and ship on the current unclassified inventory. The uninstall findings are
where further observable defects are most likely, since uninstall writes to the
user's repository by definition.

**State:** report-only throughout. No code changed, nothing signed, nothing
committed. Full gate re-run green after every batch of wiki writes
(13 / 438 / 15 / 6).

## The three corrections, together

Recorded as a set because the pattern is itself a finding: each correction came
from *measuring* rather than from reading, and each changed a recommendation.

1. **The defect pool is quadratic, not static** — changed the fix from "review
   better" to "shrink the space."
2. **Single-source-of-truth is insufficient** — changed RIG-132's goal from one
   home per fact to one authority for the meaning.
3. **The architectural divergence I named ships nothing; a different function
   ships it** — changed a vague architectural concern into one bounded,
   release-blocking leaf fix, and moved the rest to deferrable debt.

The generalisable form is now in [[traps]]: *"the architecture is wrong here" is
not the same as "this ships wrong"* — trace it to a user-invoked entrypoint
before calling it a blocker.
