---
date: 2026-08-25
source: agent
topics: testing-strategy, review-receipts, agent-working-conventions, distribution-and-release, host-and-ci-coverage
decisions:
---

Third trace in the same investigation, answering the owner's third question:
*is there an established principle that gets us out of this? Otherwise we are in
an infinite loop where fixing issues creates issues. How do we come to a close?*

Prior traces: [[2026-08-25-structural-nondeterminism-root-cause]] (the four
generators), [[2026-08-25-why-each-pass-finds-new-issues]] (the exponent — the
defect pool is quadratic in the number of homes a fact has, and every fix grows
it).

## 1. Why "review harder" cannot terminate

Set the arithmetic down once so nobody re-argues it. ~124 addressable claim
anchors in the spec ⇒ ~7,600 orderable pairs. A pass reports 2–8. Six rounds
covered ~0.4%. The receipts show the same sections recurring with *different*
partners across rounds, which is exactly what a pairwise space looks like from
the inside.

Three consequences, none of which are opinions:

- **More passes do not converge.** They sample. At 0.4% per pass with a pool
  that grows when you fix things, the expected number of passes to clean is not
  bounded by anything the project controls.
- **A clean pass is not evidence.** At this coverage, a pass reporting nothing
  is a coin flip, not a proof. Treating it as a release signal is the single
  most dangerous available mistake.
- **Better reviewers buy a constant factor.** Doubling reviewer quality halves
  a number that is already 7,600. Determinism does not help either — a
  deterministic reviewer samples the *same* 0.4% forever, which is worse.

So the escape cannot be on the review side. It has to be on the side that sets
the size of the space.

## 2. The four principles that change the exponent

These are all established; none of them are novel to this project.

**(a) DRY, as actually stated.** Hunt & Thomas: *"Every piece of knowledge must
have a single, unambiguous, authoritative representation within a system."* Note
what it says — *knowledge*, not *code text* — and note what it does not say: it
does not say "keep the copies in agreement." Agreement is O(N²) to verify and
O(1) to break. The operator that satisfies DRY is **generation**: one home is
authored, the rest are *derived*. A derived copy cannot disagree; it is not an
independent claim. Deleting a duplicate removes its entire **row** of pairs at
once. That is the only move in the project's history with the right exponent.

**(b) Make illegal states unrepresentable.** The type-driven-design formulation
(Minsky). Generalised: a contradiction is only findable if the representation
*permits* it. Two hand-maintained MCP tables permit "these disagree." One table
plus a renderer does not — the defect stops being a bug you catch and becomes a
state you cannot express. Every guard in this repo is an attempt to *detect* an
illegal state that the design still permits.

**(c) The narrow waist.** From IP and from Unix pipes: when M producers must
agree with N consumers, do not verify M×N agreements — put one thin interface
between them and verify M+N conformances. This is the answer for the host matrix
specifically. 19 hosts × 5 capability axes is not 19 tables to keep in sync; it
is one registry with 19 rows and one renderer that every path must go through.
`materializeSelectedHosts` reading `caps.*` directly instead of through
`MCP_HOSTS` is precisely a producer that bypassed the waist, which is why the
full gate is green while the shipped behaviour diverges.

**(d) Correct by construction, plus a ratchet.** Guards *verify after the fact*;
generators *construct*. But a collapse without a ratchet re-inflates — this
project has unified things before (`192f35e` "Unify MCP renderer dispositions")
and ended up with a third table. The ratchet is an architectural fitness
function in the Ford/Parsons/Kua sense: **one** `npm test` check that fails when
a commit introduces a new home for an existing fact without a declared
generator. Monotonic constraint, not a governance framework — the project's own
retrospective already lists over-engineered governance as a past mistake, so
this must be one check and a manifest, nothing more.

## 3. This repo already invented the right pattern — twice

The strongest argument for the above is that it is not a new idea here. Two
scripts already do it, and their own header comments state the principle:

`scripts/build-openclaw-skills.js`:
> *"The body is copied verbatim from `skills/<name>/SKILL.md` **so the ruleset
> never drifts**; only the frontmatter is rewritten."*

`scripts/build-review-doctrine.js`:
> *"Regenerates the ladder block inside `skills/rig-review/SKILL.md` from the
> canonical `## The ladder` section of `skills/rig/SKILL.md`, so the review
> skill's copy of the ladder **can never drift** from the one rig actually
> ships. Same generate-then-verify shape as `build-openclaw-skills.js`:
> `tests/review-doctrine.test.js` fails if the committed copy goes stale."*

That is the whole mechanism, already built, already tested, already in the gate:

1. one authored source,
2. a `build-*.js` that derives the copy (whole file, or a
   `<!-- BEGIN GENERATED ... -->` block inside a hand-written file),
3. a test that fails when the committed derivative is stale.

Two facts in this repo are handled that way and **neither has ever produced a
review finding.** Ten more facts are handled by comparison guards or by nothing,
and those are where every finding comes from. `scripts/check-rule-copies.js`
even carries the correct fix in a comment —
`// Upgrade path: generate the copies from SKILL.md if this ever misses a real drift.`
— and it was never done.

**So the recommendation is not "adopt a principle." It is: apply the pattern
this repo already runs to the ten facts that do not have it yet.** That is a
mechanical, finite, reviewable body of work, and it is the only work in this
investigation that reduces an exponent rather than covering one more pair.

## 4. Not everything is quadratic — the taxonomy that makes this finite

7,600 pairs is unworkable. But the findings do not come from 7,600 independent
sources; they come from **four classes**, each with its own terminating move.
Classifying is what turns an infinite loop into a finite checklist.

| Class | Example findings | Cost of the guard approach | Terminating move |
|---|---|---|---|
| **Duplicated fact** | split MCP tables, two uninstallers, two install paths, 7 rule copies, 7 version declarations, duplicated MCP server dir | O(N²) pairs, O(1) per guard — never closes | **Generate.** Removes the whole row at once |
| **Unreachable / miswired module** | `mcp-hosts.js` overrides never applied; printed bootstrap sequence with no producer | one guard per module noticed | **One reachability property over the shipping path** — O(1) in the number of modules, covers modules nobody has written yet |
| **Spec ↔ code drift ("Done" that isn't)** | RIG-104/105/107 Done in prose, unmet in shipped code, gate green | unbounded — prose is not checkable | **Bind every acceptance bullet to a named green test** ([[RIG-131]]) |
| **Unverified external claim** | 19 hosts × 5 capability axes, zero first wires | review cannot close these *at all* | **A first wire against the real host, once per claim.** 19×5 is finite and linear |

The fourth row deserves emphasis because it is where reviewing is not merely
inefficient but *impossible*: no amount of reading the repo can establish what
a third-party host actually reads off disk. Those findings will recur forever
under any review budget. They close by running the thing once, or by downgrading
the claim in shipped docs to "unverified". Continuing to review them is the
clearest example of spending the loop's budget where it cannot pay.

## 5. The signature currently freezes the wrong thing

One structural blocker sits under all of this and has no ticket yet.

`wiki/gate1/testing-infrastructure.manifest` byte-pins five files under the
owner's signature, including `tests/advanced-oracle.test.js` — an **enumerated
list of 68 sample cases**, 63 of which bind at the direct-require seam.

Pinning samples caps the checked surface at sign time while `rig/lib/` keeps
growing. That is not a side effect; it *guarantees* divergence, and it forces a
re-sign ceremony for every coverage increase (three re-signs in twenty commits
already). It is also why RIG-120 round 2 had to record *"I cannot edit that test
file without invalidating the owner's signature"* — the freeze is doing the
opposite of its job.

A signature should pin the **definition of acceptable**, not a sample of it. If
the pinned artefact is the property set and the generator that enumerates cases
from the registry, then adding a host or a module *extends* coverage
automatically and no ceremony is needed. The owner still controls what
"acceptable" means; they stop controlling how many examples of it exist. Raised
as [[RIG-133]].

## 6. Honest costs

- **Generation adds a build step and a staleness test per fact.** Twelve facts,
  not twelve frameworks; two already exist to copy from.
- **Tier 1 markdown-only is unaffected.** Generation runs at author/build time
  in this repo and emits markdown into the target. No installed runtime.
- **A collapse is churn during a release.** This is the real argument for
  sequencing the ratchet (cheap, stops the bleeding) ahead of the full collapse
  if v5.0.0 must ship first — but only as a deferral, with the row count
  recorded so the deferral is visible.
- **This does not make review unnecessary.** It makes review's job small enough
  that a pass can be near-exhaustive rather than a 0.4% sample.

## 7. The exit criterion — what "come to a close" means concretely

The loop has no end today because "done" means "the last review came back
clean," which at 0.4% coverage is luck. Replace it with four conditions, all
mechanically checkable, none of which depend on a reviewer's mood:

1. **Every fact has one home.** The duplicate-fact manifest has no rows left
   with disposition `collapse` or `generate`; the ratchet check is green.
   ([[RIG-132]])
2. **Every Done card names a test that is green.** ([[RIG-131]])
3. **New-finding-class rate is zero across two consecutive rounds** — measured
   from the ledger, not felt. Findings that fall into an already-closed class
   are a *regression signal*, not new work; findings in a new class mean the
   taxonomy is incomplete and the count is not yet meaningful. ([[RIG-130]])
4. **Every external capability claim has a first-wire receipt**, or the claim is
   downgraded in shipped docs. ([[RIG-129]])

**The stopping rule is condition 3, not "a review passed."** A pass with no
findings while conditions 1, 2 and 4 are unmet is exactly the state this project
has been in for six rounds.

## 8. What this changes on the board

- [[RIG-133]] raised — sign properties and a case generator, not 68 samples.
- [[RIG-132]] gains the in-repo precedent (two existing `build-*.js` generators)
  and the ratchet framing; its acceptance already carried the new-twin check.
- No sequencing change from the previous trace: [[RIG-132]] → [[RIG-125]] →
  126/127/128, with [[RIG-130]]/[[RIG-131]] alongside and [[RIG-129]] in
  parallel. [[RIG-133]] rides RIG-120's re-sign ceremony rather than adding one.
