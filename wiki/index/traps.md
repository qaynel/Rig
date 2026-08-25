# Traps

Things that have already cost this project time. Every one was discovered the
hard way. Read this before believing anything looks fine.

---

## The oracle is green at a seam the product does not use

Discovered 2026-08-22, in the release review. `tests/advanced-oracle.test.js`
loads behavior with `require(path.join(__dirname,'..','rig','lib',file))[name]`.
That is a direct module load, so a case goes green as soon as the named export
exists and behaves — whether or not any shipped code path ever calls it.

It did. All ten modules the oracle added — `skills`, `release-evidence`,
`policy`, `enforcement`, `lifecycle`, `global-writes`, `git-dispatch`,
`secret-history`, `graft`, `lint-format` — have zero production callers.
`materialize.js`, `cli-advanced.js`, `payload.js`, `bootstrap.sh`, and
`manifest.json` reference none of them. 68/68 was true and told you nothing
about the product.

Check it the cheap way before believing a green oracle:

```sh
grep -rn "require(" rig/lib/*.js rig/materialize.js scripts/*.js \
  | grep -E "policy|enforcement|lifecycle|global-writes|git-dispatch" \
  | grep -v "^rig/lib/"
```

This is the successor to the trap below, not a replacement for it. The old
version was "the suite asserts inventory, not behavior." This one is "the suite
asserts behavior, at a seam nothing reaches."

## A validator that returns `failures: []` as a literal

Same review, same day. `catalog.authorshipReport()` and
`host-capabilities.validateRegistryContracts()` both ended in a hardcoded empty
failures array. Neither read the artifact it claimed to check —
`authorshipReport` never opened a fragment file, and `contractFor` synthesized
every contract field as a constant. The acceptance cases resting on them
(`AT-P6`, and `AT-SHAPE-6`'s failures assertion) could not fail for any input.

Corrected 2026-08-23 without a re-sign: `authorshipReport` opens each fragment
and records missing/empty/malformed/undeclared-grade files; `contractFor` reads
declared contract fields, so a host that omits them fails. `failures: []` is
now a computed result. The signed assertion is unchanged; its meaning is "no
defects found."

The disposition closed loop is still there: `checks.validateDisposition`
accepts any reason containing `service-specific`, and `authorshipReport` still
builds the string `service-specific <kind> for <id>`. File inspection is what
makes the authorship gate fail for the right reason.

Grep for `failures: []`, `return true`, and `status: 'verified'` as literal
returns in anything named `validate*`, `verify*`, or `*Report`. A verification
function that never touches a filesystem or an input is asserting, not checking.

## The suite is green and means nothing

This was true of all 19 `tests/advanced-*.test.js` files as of 2026-08-19: 238
tests passed, `advanced-catalogue` and `advanced-services` passed 6/6, and 432
files still contained `TODO(Slice 10)`. Most of those files assert inventory
and non-emptiness, and a file containing the literal text `TODO` is
non-empty — calibrated to pass against placeholder content, not a foundation
to extend.

One leaf has since broken this pattern on purpose:
`advanced-lint-format.test.js` was rewritten to reject `TODO`/placeholder
content and exercise the real formatter/linter/CI-fix commands, and
`advanced-apply.test.js` exercises apply's real manifest/resume mechanics
(see [status](../status.md)). The other 18 files and 428 remaining
`TODO(Slice 10)` fragments are still exactly this trap. A green suite still
tells you nothing until a given file is checked against this list.

## `node --test <missing-file>` exits 0

It prints `Could not find` and returns success. A traceability row naming a
deleted test file therefore reads as green.

Gate 2 §13 and §10 require stat-ing every named target and asserting each
actually reported results. **Implement that; do not trust exit codes.**

## `npm test` has no specification gate

Until Slice 1 lands, green tells you nothing about specification health. The gate
that is supposed to run first and short-circuit the code tests does not exist —
`scripts/check-advanced-spec.js` has never been written.

## The default branch is `prod`

`origin/main` does not exist. Conductor's workspace metadata says `main` and is
wrong. Nothing may reference `main` or `master` — not a workflow, not a CI
config, not a release script.

D10 removed the branch dependency from Gate 1 integrity, but the branch name
still governs CI configuration and release tagging.

## Commit `8dcaa49` is mislabelled

Titled "Implement Advanced a-la-carte catalogue and delivery CLI". It actually
contains the 432 placeholders and an implementation built against a design that
was subsequently withdrawn. Do not read it as delivered work.

## The legacy uninstaller was not a head start

`scripts/uninstall.js` was leftover from an older, unrelated plugin and was
deleted in the 2026-08-20 cleanup pass. If a branch resurrects it, do not reuse
it for D11 uninstall work; the current path is `rig/lib/uninstall.js`.

## A live review receipt can look like a stale one

Through 2026-08-20, `gate2-v0.5-round3` in [`sources/reviews/`](../sources/reviews/)
was bound to the **current** technical-spec digest with verdict fail, while the
other two receipts there were void — bound to superseded bytes. It is easy to
skim the void/live split by which receipt is oldest and get it backwards; the
habit of treating receipts as historical was correct for the first two and
wrong for the third. (Editing Gate 2 to resolve round-3's blocker finding has
since voided round-3 too — see [status](../status.md) — so as of this writing
all three are void. The lesson still applies to whatever the next live receipt
is.) Always compare `target_digest` against the live file before concluding
anything.

## A matching digest over stale content is worse than a stale one

If Gate 2's header is re-pinned to current Gate 1 digests while its body is still
written against an older case set, the document *looks* current and is not. Do
not re-pin ahead of rewriting.

## Concurrent sessions edit these files

A session on another machine has amended Gate 1 and Gate 2 while another had
uncommitted changes. It merged cleanly, but re-read before editing and re-check
digests after. Do not assume the bytes you loaded are still the bytes on disk.

## `rg` is not installed

Use `grep -RIn`.

## Freeze blockers and release blockers are different lists

Conflating them deadlocks the project: Gate 2 cannot freeze until the work it
authorises is finished, and that work cannot start until it freezes. Version 0.2
had exactly that shape.

Gate 2 §17.1 lists freeze blockers — properties of the *document*, checkable
against the specification alone. §17.2 lists release blockers — properties of the
*built product*. **Do not merge them back together.**

## A partially applied control must never report as enabled

While an install's manifest header says `complete: false`, `policy status`, the
install line, and every run report must state the install is incomplete and
report no control as enabled, installed, or protecting anything. An incomplete
baseline that reports itself active is the exact failure D14 exists to prevent.

## Fixing the loop with a new proxy restarts the loop

Discovered 2026-08-25, investigating why every review round returns new findings.
Three times now, a "the tests mean nothing" trap has been closed by a check that
is still a proxy for the real property:

1. inventory → assert behavior;
2. behavior at an unreachable seam → assert every module has a production caller
   (`tests/runtime-caller-graph.test.js`);
3. and now: a module can have exactly one caller, on one of two paths, while the
   other path reads a different table.

`rig/lib/mcp-hosts.js` is imported only by `rig/lib/renderers.js`.
`materializeSelectedHosts` (`rig/lib/host-capabilities.js:331-353`) reads
`REGISTRY` directly, so `AUTO_WRITE_OVERRIDE` / `FILE_OVERRIDE` / `LEGACY_FILE`
never apply to it. Full gate green, caller-graph green, signed oracle green —
and [[RIG-104]] is on the Done board claiming both paths are unified.

The test to apply before believing a new check has closed a loop: **can this
check pass while the user-visible outcome is broken?** If yes, it is a proxy and
the next reviewer will find what it missed.

## "Done" on the board is not evidence

Same day. A card reaches Done when an agent writes a `**Done:**` paragraph.
Nothing compares that paragraph to the repository. RIG-104, RIG-105 and RIG-107
all moved to Done that way and all three are unmet in shipped code, with the full
gate green throughout. Before trusting a Done card, find the test that would fail
if the claim stopped being true. If there isn't one, the card is a description,
not a result. → [[RIG-131]].

## A failing review round is not, by itself, a signal about the code

Seven review receipts, seven `fail` verdicts, counts that never fall — round 5 is
the worst round, after four rounds of correct fixes that never reappeared.
`scripts/review-receipt.js` carries no memory of prior rounds, so each review is
an independent draw from a large latent pool. Do not read "the review found new
bugs again" as "the code got worse" or "the last fix was wrong". Until a
finding-class ledger exists ([[RIG-130]]), no round can be evidence of progress
either way. Full argument:
[structural root cause](../reasoning/2026-08-25-structural-nondeterminism-root-cause.md).

## Adding a guard is the losing move against duplicated fact

Measured 2026-08-25. Every finding this project has ever received, specification
or code, is **pairwise**: "this place says A, that place says B." Consistency is
a property of a *pair*, so the defect space is quadratic in the number of places
a fact can live — ~124 claim anchors in the technical spec is **~7,600 pairs**,
against 2–8 findings per review pass.

The receipt anchors show it directly: the same sections recur across rounds
paired with *different* partners each time (`§8.4` in rounds 3 and 5; `§5.7`,
`§8.9`, `§11.3` in rounds 4 and 5; `§13` four times in round 5 and again in round
6). §8.4 was not fixed wrong — it was reconciled with one neighbour and later
found inconsistent with another.

The project's standing response to a duplicated fact has been to add an equality
guard. A guard costs O(1) and covers exactly one pair somebody already thought
of; the pairs are O(N²) and nobody thought of most of them. That is why every
guard is green while every review fails. `scripts/check-rule-copies.js` even
names the correct fix in a comment — *"generate the copies from SKILL.md"* — and
does not do it.

Before adding another equality check, ask whether the second copy needs to exist.
Deleting a duplicate removes its whole row of pairs; a guard removes one.
→ [[RIG-132]], [why each pass finds new issues](../reasoning/2026-08-25-why-each-pass-finds-new-issues.md).

## A fix for a finding is a common source of the next finding

Same measurement. Two of the round-3 findings were introduced by commits that
were themselves fixes for earlier findings: `192f35e` *"Unify MCP renderer
dispositions"* (which added a third MCP table rather than collapsing to one) and
`35fc852` (RIG-107, which printed a command sequence whose inputs have no
producer). Clarifying one side of a contradiction adds text, text adds anchors,
and anchors add pairs. Check what a fix *adds*, not only what it resolves.

## A clean review pass is not a release signal

The inverse of the trap above, and the more dangerous half. A pass samples
roughly 0.4% of the pairwise defect space. A round that reports nothing is a
coin flip, not a proof — and it looks exactly like success. Six rounds of `fail`
followed by one quiet round would be indistinguishable from convergence.

Do not stop on "the last review came back clean." Stop on the four conditions in
[escaping the quadratic](../reasoning/2026-08-25-escaping-the-quadratic.md) §7:
every fact has one home, every Done card names a green test, the **new-finding-class
rate** is zero across two consecutive rounds, and every external capability claim
has a first-wire receipt. → [[RIG-130]].

## Signing an enumeration caps coverage at sign time

`wiki/gate1/testing-infrastructure.manifest` byte-pins `tests/advanced-oracle.test.js`,
which is a list of 68 sample cases. The signature was meant to protect the
definition of "acceptable"; because it pins samples instead of properties, it
freezes *how much* is checked while `rig/lib` keeps growing, charges an owner
re-sign for every coverage increase (three in twenty commits), and has already
stopped an agent mid-fix — round 2 recorded *"I cannot edit that test file
without invalidating the owner's signature."*

Sign the properties and the generator that enumerates cases from the registry,
never the enumeration. → [[RIG-133]].

## Some findings cannot be closed by review at all

19 hosts × 5 capability axes of third-party behaviour, zero first wires. No
amount of reading this repository establishes what another vendor's tool
actually reads off disk. Those findings recur under every review budget, forever,
because review is the wrong instrument — not because the reviewer is weak.

They close two ways only: run the wire once against the real host, or downgrade
the claim in shipped docs to "unverified". Spending review rounds on them is
spending the loop's budget where it cannot pay. → [[RIG-129]].

## A collapse without a ratchet re-inflates

De-duplicating is not durable on its own. `192f35e` *"Unify MCP renderer
dispositions"* unified and ended with a third table. Any collapse ships with one
`npm test` check that fails on a new home for an existing fact without a declared
generator — and stays **one check plus a manifest**, because a de-duplication
programme that grows its own governance layer has re-created the problem it set
out to fix. → [[RIG-132]].

## A signed acceptance case can certify code that does not ship

`tests/advanced-oracle.test.js:351` binds
`api('host-capabilities.js', 'materializeSelectedHosts')` — one of the 68
byte-pinned cases under the owner signature. That function has **zero production
callers**; only that case and `tests/advanced-hosts.test.js` reach it. The
function that actually writes host descriptors into users' repositories,
`contractFor`, carries no signed case at all.

Two lessons. **Signing an enumeration can spend the coverage budget on dead
code** — a property quantified over the current model would never have been
written against a function nothing calls ([[RIG-133]]). And **module-level
reachability cannot see this**: `tests/runtime-caller-graph.test.js` requires
every `rig/lib` *module* to have a production importer, `host-capabilities.js`
has several, so the test is green while this *export* is test-only. Only contract
conformance catches it ([[RIG-125]]).

## "The architecture is wrong here" is not the same as "this ships wrong"

Before treating an architectural divergence as a release blocker, trace it to a
user-invoked entrypoint. On this branch the same MCP-override divergence exists
in two functions with opposite dispositions: `contractFor` is reached from
`rig apply` and writes wrong descriptors into the user's repo (blocker,
[[RIG-134]] 134.1); `materializeSelectedHosts` has no production caller and
ships nothing (deferrable debt, 134.2). Earlier analysis on this branch named the
second as the live one and overstated the claim.

Classify every known finding as `debt` or `v5-observable` **with one line of
evidence for the tag**. Deferring architecture is legitimate; deferring
known-wrong shipped behaviour is not, and the two are indistinguishable until
somebody follows the call chain.

## Deferring a collapse is only safe behind a ratchet that is checkable today

A prohibition defined against an abstraction you have not built yet cannot be
enforced. "No new independent semantic interpretation" needs `HostContract`,
which arrives a phase after the ratchet is supposed to land.

The pre-migration form that actually works is a **grandfathered allowlist of
modules permitted to read the raw registry fields, which may only shrink** —
checkable today, freezes the debt while the release ships, and doubles as the
migration's progress bar during Migrate. → [[RIG-132]].
