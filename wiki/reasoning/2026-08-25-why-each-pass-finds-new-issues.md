---
date: 2026-08-25
source: agent
topics: testing-strategy, review-receipts, the-two-gates, host-and-ci-coverage
decisions:
---

Follow-up to [[2026-08-25-structural-nondeterminism-root-cause]], answering the
owner's sharper question: *one or two passes finding issues is fine — why does
**every** pass find **new** ones? Why doesn't one pass surface them all?*

The first trace said the reviews sample from a large static pool. Going through
the git trace and the receipt anchors, that is not right, and the truth is worse
and more actionable: **the pool is not static and it is not linear in the size of
the work. It is quadratic, and every fix grows it.**

## The measurement that settles it

Six of the seven receipts in [`sources/reviews/`](../sources/reviews/) are
**specification** reviews of `technical-spec.md`, not code reviews (the seventh,
`a-la-carte-v0.16-implementation`, is the code one). That is useful, because a
document's cross-references are explicit and countable in a way code coupling is
not.

Every single finding across all six rounds has the identical grammar:

> **"§X says A. §Y says B. They contradict."**

Not "this is wrong." *"These two places disagree."* Round 1: header vs §8.4.
Round 2: §17.1 vs Gate 1 D8. Round 3: §6.6 vs §7.6; AD-30 vs D19; §1 vs §11.1.
Round 4: §5.7 vs AT-LF-8/9; §11.3 vs §8.9. Round 5: §5.6 vs §13/§12.3; §8.9 vs
AT-CI-3; §5.7 vs §11.3; §8.7 vs AD-8/AD-10; §8.4 vs §1/§13; §9.3 vs §9.4.
Round 6: §14 vs §12.3/§17.2; header vs §16.

Now extract just the anchors, round by round:

```
round 3: §6.6 §10 §7.6 D14 AT-INSTALL-1 AD-30 §8.4 D20 D19 §8.4 §15 §1 AT-BASE-2 §11.1 AD-26 §8.8 ...
round 4: §5.7 AD-32 AT-LF-8 AT-LF-9 §11.3 §8.9 §9.1 §1
round 5: §5.6 §13 §12.3 AD-31 §14 §8.9 §11.2 §11.3 §13 AT-CI-3 §5.7 §11.3 §13 §17.1 §12.3 §8.7 §10 AD-8 AD-10 §6.6 §2.1 §7.6 §8.4 §1 D20 §13 AT-PRESENCE-2 §9.3 §9.4 §4.1 §17.1 §11.1 §3
round 6: §14 §12.3 §17.2 §16 §17.1 AT-PRESENCE-2 §13
```

**The same sections keep coming back, paired with different partners each time.**

- `§8.4` — round 3 (vs AD-30 / D20 / D19), round 5 (vs §1 / §13 / AT-PRESENCE-2)
- `§11.3` — round 4 (vs §8.9), round 5 (vs §5.7)
- `§5.7` — round 4 (vs AT-LF-8/9), round 5 (vs §11.3)
- `§6.6` / `§7.6` — round 3, round 5
- `§13` — four separate findings in round 5, again in round 6
- `§17.1`, `§12.3`, `AT-PRESENCE-2` — round 5, round 6
- `§1` — rounds 3, 4 **and** 5

§8.4 was not "fixed wrong" in round 3. It was correctly reconciled with D20 and
D19. Round 5 then found it inconsistent with §1 and §13 — **a different pair,
involving the same section.**

## The arithmetic

Consistency is not a property of a section. It is a property of a **pair** of
sections. The current spec carries:

| Countable anchor | N |
|---|---|
| numbered sections (`##`–`####`) | 79 |
| `AD-` design decisions | 37 |
| `AT-` acceptance ids | 68 |
| `D` owner decisions | 19 |
| **total addressable claim anchors** | **~124** |

Pairs of anchors that could contradict: **124 × 123 / 2 ≈ 7,600.**

One review pass reports 2–8 findings. At 5 per pass, exhausting that space takes
roughly **1,500 passes.** Six rounds covered about 0.4% of it.

That is the whole answer to "why doesn't one pass find everything." A pass does
not scan a list of defects; it traverses some subset of pairs and reports the
worst collisions it trips over. Nobody — human or model — can hold 7,600 pairs in
one pass, and no bounded output can report them.

And the pool is not static. **Fixing a contradiction means editing one side,
which changes that section, which re-opens every pair that section belongs to.**
§13 (the traceability table) is the highest-degree node in the document, so it
generated four findings in one round and another in the next. Meanwhile the doc
went v0.4 → v0.4 → v0.5 → v0.6 → v0.7 → v0.9 across the six rounds; round 5 (the
largest version before the trim) produced the most findings, 8.

**More claims → quadratically more pairs → more findings per pass, forever.**
This is why it feels like a rut. It is not a rut, it is a treadmill with a
positive gradient.

## The same shape in the code, from the git trace

The code side is the identical mechanism with implicit rather than explicit
cross-references. Every code finding is also pairwise:

- "the descriptor advertises `~/.deepseek/mcp.json`; the writer writes `.codewhale/mcp.json`" — a pair.
- "the printed command needs `review.json`; nothing produces it" — a pair.
- "two uninstallers disagree about what an install is" — a pair.
- "`resumeInstall` and the inline `journalWriter` resume path duplicate each other" — a pair.

And the git trace shows the pairs pre-date the passes that missed them:

| Defect | Introduced | Passes that had it in scope and missed it |
|---|---|---|
| second uninstaller (`rig/lib/uninstall.js` + `materialize.js --uninstall`) | `3e3feeb` **Tier 2 Basic materializer** — July 2026 | v0.16 implementation review, RIG-120 rounds 1 and 2 |
| linked-worktree hook write bypasses the journal (`apply.js`) | `2c4c3a0` / hardened in `4dc3e80` | rounds 1, 2 |
| `readManifest` swallows an unparsable middle JSONL line | `2c4c3a0` | rounds 1, 2 |
| split MCP tables | `192f35e` **RIG-104, "Unify MCP renderer dispositions"** | rounds 1, 2 |
| printed onboarding sequence dead-ends | `35fc852` **RIG-107** | rounds 1, 2 |

The round-3 finding map already recorded that none of these were introduced by
the round-2 fixes. The git trace says *how long* they were sitting there: the
second uninstaller has been in the tree since **July**, through every review the
project has ever run.

Note the two most damning rows. `192f35e` is titled *"Unify MCP renderer
dispositions"* and `35fc852` is the RIG-107 wiring commit — **the commits that
introduced two of the round-3 findings are themselves the fixes for earlier
findings.** A fix that adds a new table, or prints a new command sequence, adds
anchors, and adds anchors adds pairs.

There are also two commits titled *"Close production review holes in apply,
policy, checks, and uninstall"* (`4dc3e80`, `f989fb6`, both 2026-08-23) — a
review-driven pass aimed squarely at uninstall. The 2026-08-25 review then found
**ten** uninstall defects (U1–U10). The pass did not fail. It closed the holes it
traversed, in a space with far more pairs than one pass can traverse.

## Why the project keeps choosing the losing move

Here is the tell, and it is visible in a single file. `scripts/check-rule-copies.js`
guards **seven byte-identical copies** of the rule body. It cannot guard the
eighth (`skills/rig/SKILL.md`) because that copy is structurally different, so it
falls back to asserting eight hand-picked substrings survive in both, and carries
this comment:

> `// Upgrade path: generate the copies from SKILL.md if this ever misses a real drift.`

The correct fix — **generate, do not duplicate** — is written down, and not done.
`scripts/check-versions.js` is the same story: *"Rig declares its version in seven
files."* Seven copies, one guard.

Counted across the tracked tree: **60 files have at least one byte-identical
twin.** The inventory of facts with more than one home, and whether anything keeps
them equal:

| Fact | Homes | Guard |
|---|---|---|
| Rig version | 7 files | `check-versions.js` ✅ |
| Rule body | 7 copies | `check-rule-copies.js` ✅ |
| Rule body, 8th copy (`skills/rig/SKILL.md`) | 1 more | ⚠️ 8 substring canaries only |
| 7 Tier-1 skills | 3 homes each (21 files) | `rig-bootstrap.test.js:68` ✅ |
| MCP server source (`rig-mcp/` vs `rig/mcp-runtime/`) | 4 files × 2 | ❌ **none** — flagged as a round-2 minor, still open |
| MCP host disposition | `REGISTRY` + `mcp-hosts.js` overrides + `GLOBAL_MCP_CONTRACTS` + the emitted contract | ❌ none — [[RIG-125]] / [[RIG-128]] |
| Uninstall semantics | `lifecycle.js` + `uninstall.js` | ❌ none — [[RIG-125]] / [[RIG-127]] |
| Install / onboarding path | legacy `materialize.js` + staged `apply.js` | ❌ none — [[RIG-126]] |
| Resume semantics | `resumeInstall` + inline `journalWriter` | ⚠️ partially wired in round 2 |
| Host capability claims | `REGISTRY` + citations + `docs/agent-portability.md` + README matrix | ❌ none — [[RIG-129]] |

Every response this project has made to duplicated fact has been **"add a
guard."** A guard costs O(1) and covers exactly one pair you already thought of.
The pairs are O(N²) and you have not thought of most of them. That is why the
guards are all green while the reviews keep failing: the guards cover the pairs
somebody noticed, and the reviewer finds the ones nobody did.

## The answer to the owner's framing

The owner called this "the symptom of an unstable probabilistic system." That is
exactly right, with one correction about *which* component is probabilistic.

The reviewer is stochastic, but its stochasticity is not the disease — it is the
**thermometer**. Swapping in a deterministic reviewer would not help: a
deterministic sampler of 5 items from 7,600 still needs 1,500 passes, it just
picks the same 5 every time, which is worse.

The instability is that **a fact can disagree with itself**, because it lives in
more than one place. That is a property of the architecture, not of the model
reading it. And it compounds: every fix that clarifies one side adds text, adds
anchors, adds pairs.

## What actually breaks it

You cannot test your way out of a quadratic. Adding property tests (the
[[RIG-125]] plan) helps, but a property test is still a guard over pairs you
enumerated. The only move that changes the exponent is to **shrink N**:

1. **One home per fact, generated everywhere else.** Not "copy and check
   equality" — *derive*. Seven rule copies become one source plus a build step;
   the four MCP tables become one; two uninstallers become one; the duplicated
   MCP server directory becomes a copy step at build time, not a checked-in
   twin. Every duplicate deleted removes its whole row of pairs, not one pair.
2. **A standing rule that new duplication requires a generator, not a guard.**
   `check-rule-copies.js` already names this upgrade path in a comment. Make it
   policy: a change that introduces a second home for a fact must ship the
   derivation, or it does not ship.
3. **Then** the property tests of [[RIG-125]], over a much smaller N, where they
   are affordable and near-exhaustive rather than a sample.
4. And keep [[RIG-130]]'s ledger, because with N shrinking, "findings in
   already-closed classes" finally becomes a number that can trend to zero — the
   only way to ever *know* the treadmill stopped.

Order: 1 and 2 are the exponent. 3 and 4 make the result visible and stick.

## What I am not claiming

I am not claiming the past passes were bad, or that any fix was wrong. Every
finding I traced was correctly diagnosed and correctly fixed, and none recurred.
Nor am I claiming the reviewer should have found more per pass — it cannot, and
neither could a person. The defect is that the artifact has ~7,600 ways to
disagree with itself, and the project keeps adding more of them one guard at a
time.
