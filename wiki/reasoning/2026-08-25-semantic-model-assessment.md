---
date: 2026-08-25
source: agent
topics: testing-strategy, host-and-ci-coverage, review-receipts, distribution-and-release, agent-working-conventions
decisions:
---

Assessment of the outside analysis the intent owner supplied against
[[2026-08-25-escaping-the-quadratic]], held verbatim at
[`sources/reference/normalized-semantic-architecture.raw.md`](../sources/reference/normalized-semantic-architecture.raw.md).

Its thesis: *author intent once; derive everything else; force all behaviour
through one small contract; mechanically prevent the architecture from expanding
back out* — assembled from DRY-as-stated, Fowler's semantic model / model-aware
generation, the IETF hourglass narrow waist, QuickCheck-style property testing,
and Thoughtworks architectural fitness functions.

It agrees with this project's own diagnosis and improves it in four places, and
I think it is wrong about two. Recording both, because the improvements change
tickets and the disagreements are the ones this repo has already paid for once.

## 1. Accepted — "semantic model" is a real correction to "one home per fact"

This is the strongest point in the document and it invalidates my formulation of
[[RIG-132]], not merely sharpens it.

I wrote the goal as **one home per fact**. The document's §4 shows that is not
sufficient, because a single authored source still permits:

```
registry.json → renderer A
registry.json → renderer B
registry.json → special host logic C
registry.json → weird exception D
```

Each consumer re-interprets the raw facts, and the semantics diverge again with
the source of truth intact the whole time.

**This repo is the proof.** `REGISTRY` already *is* a single source of truth for
hosts. `mcp-hosts.js` derives `MCP_HOSTS` from it with `AUTO_WRITE_OVERRIDE`,
`FILE_OVERRIDE` and `LEGACY_FILE` applied; `materializeSelectedHosts` reads
`caps.mcp_config` / `caps.surfaces` off the same `REGISTRY` and applies none of
them. One source, two interpretations, divergent shipped behaviour, full gate
green. "One home per fact" was already satisfied when that bug shipped.

So the goal is not one home for the *fact*; it is **one authority for the
meaning**, with every consumer taking the interpreted result rather than the raw
row. RIG-132 is re-stated accordingly.

## 2. Accepted — waist conformance is a strictly better property than reachability

The document's §5 reframes the same bug as *a consumer bypassed the semantic
boundary*, and draws the consequence: the test to write is not "host 1..19
behave" but

> all host-specific behaviour flows through the host contract

which covers host 20 before host 20 exists.

That is a real upgrade over what I proposed. My version of this class-closing
test was "a reachability property over the shipping path," which is **rung 2 of
the proxy ladder already recorded in [[testing-strategy]]** —
`tests/runtime-caller-graph.test.js` asserts every `rig/lib` module has a
non-test importer, it is green today, and the divergence is live anyway.
"Has a caller" is satisfiable without delivering; "nothing may bypass the
contract" is not. [[RIG-125]] takes the stronger form.

## 3. Accepted — provenance belongs in the model as an enum, not in prose

§9 proposes carrying `verified | unsupported | unknown` plus an evidence receipt
in the model, and letting generation decide what the docs are permitted to say.

My version was "run the first wire once per claim, or downgrade the claim in
shipped docs." That still depends on a human or agent writing the doc honestly
and a reviewer catching it if they don't. Theirs makes **undocumented certainty
about third-party behaviour unrepresentable in generated output**, which is the
same move as the rest of the programme and is why it is better. Folded into
[[RIG-129]].

## 4. Accepted — the closure condition is structural; the review metric is only corroboration

§12 corrects the exit criterion I wrote. I made *"new-finding-class rate zero
across two consecutive rounds"* the stopping rule. It cannot be: it is still a
probabilistic instrument, and making it the definition of done reproduces, one
level up, the exact error of treating a clean pass as proof.

Corrected form: **completion is the conjunction of the structural conditions**
(one authority per semantic fact; all projections generated; fitness functions
passing; signed properties enumerating over the current model; every Done claim
resolving to executable evidence; every external claim carrying evidence or
downgraded). Two clean independent rounds is a **confidence criterion** layered
on top — corroboration that the structural conditions were the right ones, never
the definition of completion. [[RIG-130]] measures the confidence criterion and
must be labelled as such.

## 5. Declined — seven numbered fitness functions is the failure mode this repo already had

The document proposes `AFF-1` … `AFF-7` as a numbered regime, plus a normative
intent layer, plus a named architecture ("Normalized Semantic Architecture").

[[2026-08-20-first-attempt-retrospective]] lists the intent owner's own five
mistakes from the first attempt. Two of them are **over-engineered governance**
and **mechanism-before-leaf**. A programme whose first deliverable is seven
numbered architectural obligations and a capitalised name for an architecture
that does not exist yet is that shape exactly, and the fact that the mechanisms
underneath are individually well-founded is not protection — the mechanisms in
the first attempt were well-founded too.

Take the two that carry nearly all the value:

- **No second semantic authority** (AFF-1) — the ratchet [[RIG-132]] already
  specifies.
- **No bypass of the host contract** (AFF-3) — the class-closing property in §2
  above, which is [[RIG-125]].

The rest are ordinary tests and should be written as ordinary tests, under their
own ticket, without a numbering scheme and without a governance vocabulary. And
do not name the architecture. Naming an architecture before it is built is how
the first attempt began; the name can be earned afterwards if it is still wanted.

**Use the established terms** where they replace invented ones — *semantic
model*, *narrow waist*, *property-based testing*, *architectural fitness
function* are all real literature and cost nothing to adopt. That is different
from erecting a regime.

## 6. Declined as ordered — RIG-131 must not be fourth

The document's order is **132 → 133 → 125 → 131**, with 130 alongside.

The 132-before-133-before-125 spine is right, and better than the order I
proposed: collapsing the state space first, then making signed coverage grow
*with* that space, then writing composition properties into a signing scheme
that can hold them. Adopt that.

But [[RIG-131]] cannot be fourth. It is the check that a Done claim resolves to
a green test — and 132, 133 and 125 are themselves large pieces of work that will
be marked Done by agents. Landing 131 last means the entire structural programme
is recorded as complete in agent prose, which is the precise mechanism that put
RIG-104, RIG-105 and RIG-107 in Done while unmet in shipped code with the gate
green. It is also the cheapest item on the board. It goes **first or concurrent**.

Working order: **131 (immediately, cheap) → 132 → 133 → 125 → 126/127/128**,
with 130 alongside throughout and 129's first-wire inventory in parallel.

## 7. Two constraints the document does not know about

- **Tier 1 is markdown-only in installed repositories.** The target diagram's
  `runtime → adapters → install/uninstall` arm is fine *in this repo* — generation
  runs at author/build time and emits markdown — but nothing in that arm may
  become an installed runtime, sync engine or generated `.env` in a target repo.
  The semantic model is a build-time artefact here, not a shipped one.
- **This branch is finishing v5.0.0.** The target architecture is a rewrite of
  the project's spine. Whether it lands before or after the release is a real
  decision with a real cost either way, and the document treats the plan as free.
  The honest split, if the release must go first: take the ratchet and RIG-131
  now (both cheap, both stop the bleeding), defer the collapse and the model,
  and record the deferred row count so it stays visible instead of becoming
  the default.

## 8. Net effect on the board

- [[RIG-132]] — goal re-stated from "one home per fact" to "one authority for the
  meaning, consumers take the interpreted result." The `REGISTRY` /
  `materializeSelectedHosts` divergence is the in-repo proof that the weaker
  form is insufficient.
- [[RIG-125]] — the loop-breaker property becomes contract-conformance ("nothing
  bypasses the host contract"), not reachability. Covers hosts not yet added.
- [[RIG-129]] — provenance becomes a modelled enum with an evidence receipt, and
  generation refuses to emit "supported" without `verified`.
- [[RIG-130]] — relabelled: it measures a *confidence criterion*, not the
  definition of done.
- [[RIG-133]] — unchanged in substance; moves ahead of RIG-125 in the order.
- Sequencing: **131 → 132 → 133 → 125 → 126/127/128**, 130 alongside, 129 parallel.
