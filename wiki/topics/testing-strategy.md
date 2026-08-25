# Testing strategy

## What it is

Testing begins with Gate 1's independent acceptance cases, transcribes them into
an executable specification gate, then implements behavior in tracer-bullet
slices. Development runs are diff-scoped, CI is whole-repository, and dependent
testing rungs fail fast while reporting later rungs as not run. CI runs selected
executable services only when they are repo-CI-applicable at their active grade;
for lint-format, that means Evidence only. [Gate 2 §9.2 and §13–14](../gate2/technical-spec.md#13-acceptance-traceability)

## Why it is this way

The existing green suite proves inventory and non-emptiness rather than the
frozen behavior, so extending it would preserve false confidence. Exact ID-set
equality, required target existence, result-count assertions, and semantic
service review make omission visible. [Known traps](../index/traps.md)

## What binds it

`G7`–`G9` define Rig's TDD, debugging, and independent-review doctrine. `AD-18`
drives the executable oracle, and every Gate 2 §13 row names a mechanism and
target. [Foundational log](../sources/logs/grill-decisions.md)
[Acceptance index](../index/acceptance-cases.md)

## What was rejected

Implementation-authored acceptance, trusting exit status alone, file-presence
tests, no-op bindings, parallel template authoring, and a missing target counting
as pass were rejected. [Rejected approaches](../index/rejected.md)

## Authorities and sources

- Frozen oracle: [Gate 1 acceptance](../gate1/acceptance.md)
- Traceability and slices: [Gate 2 §13–14](../gate2/technical-spec.md#13-acceptance-traceability)
- Captured testing sources: [testing vision](../sources/reference/testing-pipeline-vision.raw.md) and [mutation taxonomy](../sources/reference/mutation-testing-taxonomy.raw.md)
- First real interrupted-apply evidence: [AT-INSTALL-1 resolution trace](../reasoning/2026-08-20-resolve-at-install-1.md)
- Cleanup survey rulings: [reasoning trace](../reasoning/2026-08-20-cleanup-survey-decisions.md)

## What is still open

The executable specification gate now exists and runs first:
`node scripts/check-advanced-spec.js` verifies the owner signature over the
five-file manifest before any code test, and the 68 cases report 68 pass /
0 fail. That closes the gap this section used to describe and opens a different
one.

**A green oracle alone is not evidence that the product works.** The 2026-08-22
fresh review found that the oracle bound behavior only by direct
`require(file)[name]`, so 68/68 was compatible with a library no shipped code
path could reach. That total-unreachability claim is now superseded: an
active-runtime install journals `.rig/bin/rig`, and an end-to-end regression
uses that installed command to plan, apply, and check the lint-format leaf.

That is a property of how the oracle binds, not a defect in any one test, and it
is worth stating plainly because it is the successor to the older trap on this
page. The previous version was "the suite asserts inventory, not behavior." This
one is "the suite asserts behavior, at a seam the product does not use." Both
produce a green suite that means less than it looks like it means.

Those two checks used to return `failures: []` unconditionally. They no longer
do. `authorshipReport()` opens each fragment file; `contractFor()` reads
declared host-contract fields instead of inventing them. The signed cases still
assert `failures: []`, which now means no defects were found. The remaining
honest limit is narrower: the signed oracle still binds many functions by
direct `require`, and one installed lint-format tracer does not prove every
runtime module or behavior is wired through a shipping caller.
[fresh review](../reasoning/2026-08-22-mvp-release-review.md) ·
[Status](../status.md#what-exists-in-the-code-today)

The structural half of that limit is now guarded: a production caller-graph
test scans every runtime library module and fails if one is imported only by
tests. Behavioral shipping-path cases separately exercise installed
lint-format, managed graft apply, commit validation, MCP enforcement, and the
release-review wrapper. This does not make direct-require oracle cases redundant;
it ensures their modules cannot silently become library-only again.

### The proxy ladder (2026-08-25)

Read the three corrections above as a sequence and they are one shape repeating,
not three separate lessons. Each rung fixed the previous *instance* and kept the
*shape*: a proxy that can be satisfied without delivering.

| Rung | Trap | Fix | How the next round beat it |
|---|---|---|---|
| 1 | Suite asserts inventory; `TODO` counts as non-empty | Assert behavior | Behavior asserted at a seam nothing reaches |
| 2 | Oracle green at a seam with zero production callers | `tests/runtime-caller-graph.test.js` — every `rig/lib` module must have a non-test importer | "Has a caller somewhere" is not "is on the path a user runs"; two callers may read two different tables |
| 3 | `rig/lib/mcp-hosts.js` has exactly one importer (`renderers.js`); `materializeSelectedHosts` reads `REGISTRY` directly and never sees the three product overrides | *open* — [[RIG-125]] | — |

Rung 3 is green on the full gate, green on the caller-graph test, and green on
the signed case `api('host-capabilities.js', 'materializeSelectedHosts')` —
because that case calls the diverging function in isolation, which is what the
direct-`require` seam guarantees will pass. [[RIG-104]] sits on the Done board
asserting the two paths are unified. They are not.

The measurable form of the limit: **68** of the signed cases load through
`api(file, name)`; **5 of 65** oracle tests reach the shipping path. So the
signed definition of acceptance is "each function, called alone, behaves", while
every finding the release reviews return is a composition property — two paths
agreeing, a printed sequence running, an install reversing. The defect space and
the check space barely intersect, and the check space cannot grow without an
owner re-sign of a byte-pinned file.

The next fix has to be a property, not a better proxy: it must fail when the
user-visible outcome fails, not when a mechanism is absent. Full argument:
[structural root cause](../reasoning/2026-08-25-structural-nondeterminism-root-cause.md) ·
[[RIG-125]] · [[RIG-131]].

### Why property tests are necessary but not sufficient (2026-08-25)

The proxy ladder above explains why each *kind* of check kept failing. A second
measurement explains why the *count* never falls.

Consistency is a property of a **pair** of places, not of one place. The
technical spec carries ~124 addressable claim anchors (79 sections, 37 `AD-`, 68
`AT-`, 19 `D`) — about **7,600 pairs**. A review pass reports 2–8 findings, so
six rounds covered roughly 0.4% of the space, and the receipt anchors show the
same sections recurring with different partners each round rather than being
re-broken. The code side is the same with implicit cross-references.

So a property test — the [[RIG-125]] plan — is still a guard over pairs somebody
enumerated. It is the right instrument, and over today's surface it is another
sample. The exponent only moves when a fact stops having more than one home
([[RIG-132]]): deleting a duplicate removes its whole row of pairs, while a guard
removes one. Collapse first, then write the property tests over the smaller N,
where they are close to exhaustive rather than illustrative.
[why each pass finds new issues](../reasoning/2026-08-25-why-each-pass-finds-new-issues.md)

### Generate, don't compare (2026-08-25)

The project's guards are all *verify-after-the-fact*: assert two hand-maintained
copies still agree. That costs O(1) per pair somebody noticed, against a pool
that is O(N²) in the number of homes a fact has. It is why the full gate is
green while every review round fails.

The alternative is already in this repo, twice —
`scripts/build-openclaw-skills.js` and `scripts/build-review-doctrine.js` —
under the shape **one authored source → a `build-*.js` that derives the copy →
a test that fails when the committed derivative is stale**. Both header comments
state the intent explicitly ("so the ruleset never drifts", "can never drift").
**Neither fact has ever produced a review finding.** Every finding comes from the
ten facts handled by comparison guards or by nothing.

Prefer a derived copy to a checked one. A derived copy is not an independent
claim, so it cannot disagree — deleting a duplicate removes its whole row of
pairs, where a guard removes one. Full argument, the four principles it rests on
(DRY as stated, illegal states unrepresentable, the narrow waist, correct-by-
construction plus a ratchet) and the defect taxonomy that makes the remaining
work finite: [escaping the quadratic](../reasoning/2026-08-25-escaping-the-quadratic.md).

### The four defect classes and their terminating moves (2026-08-25)

Findings do not come from 7,600 independent sources; they come from four classes,
each with one move that closes the whole class:

| Class | Terminating move |
|---|---|
| Duplicated fact | **Generate** — removes the whole row of pairs ([[RIG-132]]) |
| Unreachable / miswired module | **One reachability property over the shipping path** — O(1) in the number of modules, covers modules not yet written ([[RIG-125]]) |
| Spec ↔ code drift ("Done" that isn't) | **Bind every acceptance bullet to a named green test** ([[RIG-131]]) |
| Unverified external claim | **A first wire against the real host**, once per claim — review cannot close these at all ([[RIG-129]]) |

Classifying is what turns an unbounded loop into a finite checklist. It is also
the unit [[RIG-130]]'s convergence metric counts: a finding in an already-closed
class is a regression signal; a finding in a *new* class means the taxonomy is
incomplete and the count is not yet meaningful.

### Contract conformance closes the class; reachability does not (2026-08-25)

Correction to the "four defect classes" table above, from the outside analysis
the intent owner supplied
([source](../sources/reference/normalized-semantic-architecture.raw.md),
[assessment](../reasoning/2026-08-25-semantic-model-assessment.md)).

That table gave the miswired-module class the terminating move *"one reachability
property over the shipping path."* That is **rung 2 of the proxy ladder recorded
above** — `tests/runtime-caller-graph.test.js` asserts every `rig/lib` module has
a non-test importer, it is green, and `materializeSelectedHosts` bypasses
`MCP_HOSTS` anyway. "Has a caller" is satisfiable without delivering.

The property that actually closes the class is **conformance to the narrow
contract**:

> All host-specific behaviour flows through the host contract.

It covers host 20 before host 20 exists, which an enumeration over hosts 1–19
cannot. Restate the defect to match: not *"this function holds the wrong value"*
but *"a consumer bypassed the semantic boundary."* The first is one finding; the
second is a class with one guard.

Same correction one level up: a **single source of truth is not sufficient**.
`REGISTRY` is one, and two consumers still interpreted it differently. What must
be single is the *authority for the meaning*; consumers take the interpreted
result, never the raw row.

### The stopping rule is structural; the review metric only corroborates (2026-08-25)

Also corrected. "New-finding-class rate zero across two consecutive rounds" was
written as the release stopping rule; it cannot be. It is a probabilistic
instrument, and promoting it to the definition of completion repeats — one level
up — the error of treating a clean pass as proof.

Completion is the **conjunction of the deterministic structural conditions**: one
authority per semantic fact; all projections generated; the fitness functions
passing; signed properties enumerating over the current model; every Done claim
resolving to executable evidence; every external claim carrying evidence or
downgraded. Two clean independent rounds sits on top as a *confidence criterion*
— corroboration that the conditions chosen were the right ones, never a
substitute for them.
