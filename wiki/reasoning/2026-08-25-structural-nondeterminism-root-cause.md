---
date: 2026-08-25
source: agent
topics: testing-strategy, review-receipts, agent-working-conventions, host-and-ci-coverage, distribution-and-release
decisions:
---

The intent owner asked the question directly: *why does every review round prop
up new bugs?* Not "fix these findings" — "find the wall we keep hitting." This
trace answers the generator question, from the review record, the ticket
history, and first-hand code verification. It is analysis, not a decision. The
decisions it asks for are on [[RIG-125]], [[RIG-130]], [[RIG-131]] and
[[RIG-110]].

## The claim being tested

"Every review finds new bugs" is not, by itself, evidence of bad code. It is
evidence about the *relationship* between the checking system and the product.
Two very different worlds produce the same symptom:

- **World A:** the code is genuinely unstable; each fix breaks something else.
- **World B:** the code is roughly as buggy as it was, the defect pool is large
  and static, and each review draws a fresh random sample from it.

These need different cures. World A wants better fixes. World B wants a
different instrument — because in World B you can fix findings perfectly, at
100% success, forever, and the next review still comes back full.

## The evidence says World B

Seven review receipts exist in [`sources/reviews/`](../sources/reviews/). Every
one is `fail`. Their finding categories:

| Round | blocker | major | minor | dominant category |
|---|---|---|---|---|
| gate2-v0.4-round1 | 1 | 1 | 0 | contradiction |
| gate2-v0.4-round2 | 1 | 1 | 2 | contradiction |
| gate2-v0.5-round3 | 1 | 2 | 1 | contradiction |
| gate2-v0.6-round4 | 1 | 1 | 1 | contradiction |
| gate2-v0.7-round5 | 2 | 4 | 2 | contradiction |
| gate2-v0.9-round6 | 1 | 1 | 1 | contradiction |
| v5.0.0 round-3 (no receipt on disk) | 1 | 5 | 2 | architecture / deliverability |

Two things stand out. The counts do not decay across six rounds — round 5 is the
*worst* round, after four rounds of fixes. And the modal category is
`contradiction`: a claim somewhere disagreeing with the code. That is not a
category a test suite can express, which is the first clue about where the wall
is.

Meanwhile the *specific* findings never recur. `tests/release-blockers.test.js`
holds 38 cases, each named after one past defect ("uninstall still removes
unrelated files when one OpenClaw global entry cannot be unregistered",
"preimage backups land under git-path rig and are not staged by git add -A").
So found defects stay dead, and the round-3 receipt confirms the round-2 majors
"did not reappear."

Findings never come back, and the counts never drop. That is the signature of
sampling from a pool nobody is draining.

## Generator 1 — acceptance is signed at the wrong seam, and frozen there

The oracle is 68 acceptance cases in `tests/advanced-oracle.test.js`, byte-pinned
under the owner's key in `wiki/gate1/testing-infrastructure.manifest`.

Counted today:

- **68** calls to the helper `api(file, name)` — which is
  `require(rig/lib/<file>)[<name>]`, a direct module load plus one exported
  function.
- **65** `test(...)` blocks; **5** of them touch the shipping path via
  `h.inspect / h.plan / h.apply / h.check / h.runMaterialize`.

So the signed, frozen definition of "this product is acceptable" is almost
entirely: *each function, called alone, behaves.* It says nothing about two code
paths agreeing, a printed command sequence running, an install reversing, or a
descriptor matching what the writer does.

Now look at what the reviews actually find. Round 3's eight findings: the printed
onboarding sequence dead-ends; two uninstallers disagree; the journal is dropped
while files are retained; a worktree hook write bypasses the journal; MCP
disposition is split across three tables. Every one of those is a **composition**
property. Not one of them is expressible as "function F, called alone, behaves."

The defect space and the check space barely intersect. Reviews find new bugs
because reviews are the only instrument in the project that reads composition.

And the check space cannot grow. `advanced-oracle.test.js` is byte-pinned; the
RIG-120 round-2 record states it plainly — *"I cannot edit that test file without
invalidating the owner's signature — that is the one boundary in this whole
ticket I will not cross."* The manifest has been re-signed 3 times across 20
commits on this branch. `rig/lib/` kept growing over those same commits.
**Claim surface grows; check surface is pinned by a ceremony that runs rarely.**
The gap between them is the finding reservoir, and it widens monotonically.

This is [[2026-08-20-first-attempt-retrospective]] mistake 4 — *"the governance
grew faster than the thing it was meant to govern"* — with the sign flipped. The
governance is no longer merely expensive; it is now the thing preventing the
check surface from tracking the product.

## Generator 2 — every fix for the loop has been a new *proxy* for the real property

The [testing-strategy hub](../topics/testing-strategy.md) already records this as
a sequence of corrections. Read as a sequence, it is a ladder, and each rung has
the same shape:

| Rung | The trap found | The fix | Why it failed next round |
|---|---|---|---|
| 1 | Suite asserts inventory; a file containing `TODO` is non-empty | Assert behavior | Behavior asserted at a seam nothing reaches |
| 2 | Oracle green at a seam with zero production callers | `tests/runtime-caller-graph.test.js`: every `rig/lib` module must be imported by something under `rig/`, `scripts/`, `hooks/` | "Has a caller somewhere" ≠ "is on the path a user runs", and two callers may read two different tables |
| 3 (now) | `mcp-hosts.js` has exactly one importer; the catalogue path reads `REGISTRY` directly | — | — |

Rung 3, verified in code today, not taken from the wiki:

```
$ grep -rn "mcp-hosts" rig scripts hooks tests | grep -v "rig/lib/mcp-hosts.js:"
rig/lib/renderers.js:7:const { MCP_HOSTS } = require('./mcp-hosts');
```

`materializeSelectedHosts` (`rig/lib/host-capabilities.js:331-353`) builds its
`entry.mcp` straight off `caps.mcp_config` and `caps.surfaces`, never through
`MCP_HOSTS`. So `AUTO_WRITE_OVERRIDE`, `FILE_OVERRIDE` and `LEGACY_FILE` are
invisible to it: for `codewhale` the catalogue advertises the user-global
`~/.deepseek/mcp.json` while the renderer writes repo-local
`.codewhale/mcp.json`; for `antigravity` it advertises a repo MCP scope that
Rig deliberately never writes.

[[RIG-104]] is on the Done board asserting *"Both `renderers.js` (legacy Basic
path) and the catalogue descriptor path now read it."* That is false in the
shipped code. It is false while the full gate is green, while the caller-graph
test passes, and while `api('host-capabilities.js', 'materializeSelectedHosts')`
is one of the 68 signed cases — because that case calls the diverging function
in isolation, which is exactly what the seam guarantees will pass.

The pattern to name: **each rung fixed the previous instance and kept the shape.**
Presence → behavior → existence-of-a-caller. All three are proxies. None is
"the user-visible property holds end to end." A proxy property is a check you can
satisfy without delivering, so the next reviewer — who reads the product, not
the proxy — finds the gap again. Rung 4 will do this too unless the next fix is a
property rather than a better proxy.

## Generator 3 — the review loop has no memory, so convergence is unmeasurable

`scripts/review-receipt.js` spawns a fresh reviewer session with a general
adversarial prompt over seven axes (coverage, correctness, contradiction,
testability, architecture, placeholders, overreach) against the whole diff and
the whole codebase. It binds the result to digests and writes a receipt.

What it does not carry: any record of what previous rounds found, which classes
were closed, or what guards those closures. There is no input saying *"the
uninstall-orphan class is closed and guarded by test X — verify the guard, then
look elsewhere."*

So each round is an independent draw. The reviewer re-derives priorities from
scratch, is free to spend its attention anywhere, and — with a large latent pool
— returns a fresh 5-8 findings. The project then converts *some* of them into
individual regression cases in `release-blockers.test.js` and moves on. The pool
is never enumerated, never partitioned into classes, and never measured.

This is why there is no felt determinism. Determinism here does not mean "the
LLM returns the same bytes twice." It means **a monotone, observable quantity**:
findings in already-closed classes trending to zero. Nothing in the current loop
computes that number, so no round can ever be evidence of progress. Six rounds of
`fail` look identical to zero rounds of work.

There is one recent move in the right direction: RIG-124's re-review cap in
`review-receipt.js` stops an agent from grinding the same author-context. That
caps the *cost* of the loop. It does not close it.

## Generator 4 (amplifier) — the claim surface is far larger than the verified surface

`rig/lib/host-capabilities.js` REGISTRY carries 19 hosts × five axes
(instruction, native skill, hooks, MCP, CI) — roughly a hundred assertions about
other vendors' products, each hand-maintained, each pinned to one citation.

[[RIG-110]] records that **not one** of them has a real first-wire verification.
[[RIG-129]] found the citation checking is not machine-verifiable either: `pi` is
marked *"MCP refused by design"* and the cited page does not say that (pi supports
MCP via extension), while two hosts cite two different URLs for the same claim.

A test cannot check a claim about someone else's product. A reviewer with a web
tool can. So this surface is a permanent, growing supply of exactly the modal
finding category — `contradiction` — and it grows every time a host is added.

## The synthesis

The wall is not the code and it is not the reviewer. It is this:

> **The project's definition of "done" is anchored to a frozen unit-seam oracle,
> while the product's real risk lives in composition and in claims about the
> outside world. The check surface is pinned; the claim surface grows. Review is
> the only instrument that reads the gap, and it reads it by sampling with no
> memory.**

Under that architecture, "every review finds new bugs" is not a quality signal at
all — it is the arithmetically guaranteed output. Fixing findings faster cannot
change it. Only three things can: move acceptance to the product seam, make
"Done" mechanically mean a named green property, and give the review loop a
memory so convergence becomes a number.

## What this means for the four remedies

1. **Move acceptance from the unit seam to the product seam.** This is
   [[RIG-125]]'s loop-breaker list — MCP equivalence across all 19 hosts, one
   uninstall authority, a real install→uninstall roundtrip, the printed
   onboarding sequence run to a green `check`. I verified its central claim
   independently and it holds. The one thing RIG-125 does not say is that these
   tests belong *in the signed oracle*, not beside it — otherwise the signed
   definition of acceptance still describes the unit seam and rung 4 arrives on
   schedule. That needs the owner re-sign ceremony [[RIG-120]] already requires,
   so it costs one ceremony, not two.
2. **Make "Done" mean a named green test.** Today a card moves to Done on an
   agent's prose. RIG-104, RIG-105 and RIG-107 all moved that way and all three
   are unmet in shipped code. → [[RIG-131]].
3. **Give review a memory.** Persist findings with a class tag and the guard that
   closes each class; feed the closed set into the next round; track
   findings-in-closed-classes as the convergence metric. → [[RIG-130]].
4. **Shrink the claim surface to the evidence.** A host row with no first wire
   should emit "unverified", not a contract. That turns [[RIG-110]] from an
   unbounded finding reservoir into a bounded one, and it is already one of
   RIG-110's own options (pointer-only roster) — it just was not framed as the
   structural fix. → [[RIG-110]], with [[RIG-129]] for the citation half.

Order matters. 2 and 3 are cheap and make 1's result *stick*; 1 without them
closes today's instances and leaves the shape. Do not start [[RIG-126]] /
[[RIG-127]] / [[RIG-128]] before 1, per the existing playbook in
[[2026-08-25-rig120-round3-finding-map]].

## What I did not conclude

I did not find evidence for World A. The fix quality across rounds looks good:
round-1 and round-2 majors were correctly diagnosed, correctly fixed, guarded by
named regression tests, and did not reappear. The people-and-agent execution is
not the problem. The instrument is.
