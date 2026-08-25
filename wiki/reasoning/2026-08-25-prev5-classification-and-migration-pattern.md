---
date: 2026-08-25
source: agent
topics: host-and-ci-coverage, distribution-and-release, testing-strategy, enforcement-and-git-dispatch-wiring
decisions:
---

Assessment of the second outside analysis
([`sources/reference/branch-by-abstraction-migration.raw.md`](../sources/reference/branch-by-abstraction-migration.raw.md)),
which answers the sequencing question left open at the end of
[[2026-08-25-semantic-model-assessment]]: *does the semantic-model collapse land
before or after v5.0.0?*

Its answer: **after** — ship v5.0.0 with a ratchet, migrate the spine in v5.1
using **Branch by Abstraction** / **Parallel Change** (Expand → Migrate →
Contract), subject to five pre-v5 conditions, with one release-blocking
exception.

It is right, and it dissolves the question rather than picking a side. It also
names the one condition that turned out to be actionable immediately — and
running it produced a correction to something this wiki currently asserts.

## 1. The false dichotomy I posed

I framed the decision as *before v5.0.0 (slip the release, fix the spine while
it is small)* or *after v5.0.0 (ship, defer the collapse)*. That framing
smuggled in an assumption: that "after" means a big-bang migration one release
later.

Branch by Abstraction removes the assumption. Insert the abstraction first,
migrate consumers one at a time behind it, delete the old implementation last —
the system stays releasable at **every commit** of the migration. Parallel
Change states the same discipline for an interface: Expand (add the new without
removing the old), Migrate (move consumers incrementally), Contract (delete the
old path once nothing uses it).

That matters more than usual here. This project's own first-attempt
retrospective names **bulk authoring** as one of the five mistakes. "73 files
changed / semantic-model rewrite complete / hope" is precisely the failure mode
the retrospective describes, and it is what a deferred-then-big-bang plan would
have produced in v5.1.

**Accepted.** The migration order is Expand → Migrate → Contract with the waist
inserted first at behaviour parity.

## 2. The sharpened invariant — take it verbatim

The source states the RIG-132 invariant better than [[2026-08-25-semantic-model-assessment]]
did:

> **Consumers may consume semantic results, but may not independently interpret
> semantic inputs.**

Bad:

```javascript
const host = REGISTRY[id];
if (host.mcp === ...)        // my interpretation
deriveAutoWriteMyOwnWay(host);
```

Good:

```javascript
const semantics = HostContract.resolve(id);
semantics.mcp.disposition
semantics.mcp.autoWrite
semantics.mcp.configPath
```

The raw model owns data. The semantic layer owns interpretation. Consumers own
neither. This is better than "one authority for the meaning" because it is
phrased as a **prohibition on a consumer**, which is what a fitness function can
actually check. Folded into [[RIG-132]] verbatim.

The accompanying distinction is worth keeping too: **canonical representation**
("where is the input knowledge authored?") versus **semantic authority** ("who
decides what it means?"). SSOT only ever addressed the first. That is exactly
why `REGISTRY` was a single source of truth throughout the period the two MCP
paths disagreed.

## 3. The release-blocking exception, actually run

The source's one exception to "defer everything":

> if a known bypass causes **incorrect behaviour in a capability v5.0.0 claims to
> support**, fix that concrete behaviour or downgrade the claim before shipping.

That is a concrete pre-release gate, so it was run against the bypass this wiki
has been citing as the flagship example. **The result splits, and one half
corrects the wiki.**

### 3a. `materializeSelectedHosts` is dead code — not shipped, not a blocker

```
$ grep -rn "materializeSelectedHosts" rig scripts hooks tests bin
rig/lib/host-capabilities.js:327   (definition)
rig/lib/host-capabilities.js:362   (export)
tests/advanced-hosts.test.js:90
tests/advanced-oracle.test.js:351
```

**Zero production callers.** Only two test files reach it — and one of them is
the signed oracle.

The shipping MCP write path is `rig/materialize.js` → `renderers.js` →
`MCP_HOSTS`, and it honours all three product overrides correctly. Verified by
execution, not by reading:

```
auto-write hosts: claude, codex, vscode-codex, cursor, copilot, copilot-cli,
                  kiro, opencode, openclaw, gemini, devin, swival, codewhale
antigravity {"disposition":"repo","autoWrite":false,...} renderer:false AUTO:false
codewhale   {"disposition":"user_global","autoWrite":true,
             "file":".codewhale/mcp.json"} renderer:true AUTO:true
pi          {"disposition":"unsupported","autoWrite":false,
             "file":".omp/mcp.json"} renderer:false AUTO:false
```

RIG-105's owner-approved manual-only decision for antigravity **is** honoured in
the shipped write path. So this half is architecture debt: dead code that
diverges from the live path. **Defer.**

**Correction to this wiki.** [[2026-08-25-structural-nondeterminism-root-cause]]
and the sections it seeded describe `materializeSelectedHosts` as a live shipped
divergence and RIG-104's Done claim as "false in shipped code." For *that
function* the framing was overstated — it ships nothing. The traces stay as
written, per [[README]]; the tickets and hubs are corrected.

### 3b. `contractFor` **is** live, and it writes wrong files — this one blocks

The divergence does ship, through a different function than the one the wiki
named:

```
rig/materialize.js
  → lib/cli-advanced.js  (runAdvanced)
    → lib/apply.js       applyPlan  (:197)
      → materializeHostAdapters     (:435)
        → contractFor    (host-capabilities.js:223)
          → writes .rig/host-contracts/<host>/<axis>.json
```

`rig apply` is a user-invoked command — `rig/bootstrap.sh:131` prints it as the
install sequence. `contractFor` reads `REGISTRY` directly, so the three product
overrides never reach the descriptors it emits **into the user's repository**.

That is the source's "observable incorrect behaviour in a capability v5.0.0
claims to support," and [[RIG-128]] already documents the instances — 128.2 in
particular: for antigravity the emitted descriptor advertises
`config_scope: repo`, `path: .agents/mcp_config.json`, contradicting the shipped
manual-only decision and the manual note that points users at
`~/.gemini/config/mcp_config.json`. An agent that trusts the emitted contract
looks in the wrong place.

**Release-blocking.** Bounded leaf fix — route `contractFor` through the
interpreted host semantics — or downgrade the affected claims. Not a licence to
pull the whole collapse into v5.0.0.

### 3c. The finding that is better than either

One of the **68 signed acceptance cases** —
`api('host-capabilities.js', 'materializeSelectedHosts')`,
`tests/advanced-oracle.test.js:351` — exercises a function with **no production
caller at all**.

That is the frozen-oracle-at-the-wrong-seam argument in its purest available
form. The owner's signature is spending part of a capped, ceremony-gated
coverage budget certifying dead code, while the function that actually writes
descriptors into user repositories (`contractFor`) carries no signed case.
Strengthens [[RIG-133]] considerably: the enumeration is not merely too small,
it is partly aimed at code that does not ship.

It also re-confirms the rung-2 point in [[testing-strategy]] from a new angle:
`tests/runtime-caller-graph.test.js` requires every `rig/lib` **module** to have
a production importer. `host-capabilities.js` has several, so the test is green
while this **export** is test-only. Module-level reachability cannot see it;
contract conformance can.

## 4. Two corrections to the migration plan as written

### 4a. Phase 0's ratchet cannot reference a contract that does not exist yet

The source's Phase 0 (pre-v5) is *"no new independent semantic interpretation of
host/domain facts"*, with Phase 1 introducing `HostContract`. As ordered, the
Phase 0 ratchet has nothing to point at — the prohibition is defined against an
abstraction that arrives a phase later.

Implementable pre-v5 form: **a grandfathered allowlist of the modules permitted
to read raw `REGISTRY` fields, which may only shrink.** A static check that no
module outside the allowlist destructures `mcp_config`, `surfaces`, `instruction`
or the other raw capability fields; adding a module to the allowlist fails CI.
That is checkable today, it freezes the debt at its current value while v5.0.0
ships, and in Phase 2 each migrated consumer is simply removed from the list —
so the allowlist *is* the migration's progress bar. When it empties, Contract is
done.

### 4b. The debt inventory must be the same artefact the ratchet reads

The source's pre-v5 condition 3 is "commit the existing duplicate/bypass
inventory as explicit debt." If that lands as a prose debt register **and** the
ratchet keeps its own config, the de-duplication programme has begun by
duplicating a fact. One artefact: the allowlist/manifest is the debt inventory,
the ratchet reads it, and the count it prints is the number reported.

## 5. Scope caution, again

The first source proposed `AFF-1`…`AFF-7`; this one proposes Phase 0 through
Phase 5. The phases are fine — Expand/Migrate/Contract genuinely is three steps
and the rest is sequencing — but they are a **working order, not a governance
artefact**. No phase-gate ceremony, no numbered regime, no name for the
architecture. Same reasoning as
[[2026-08-25-semantic-model-assessment]] §5.

## 6. Accepted decision

**Semantic-model collapse lands after v5.0.0, starting in v5.1, as
Expand → Migrate → Contract.** Pre-v5 conditions, as amended:

1. [[RIG-131]] lands (Done resolves to a named green test).
2. The **raw-field allowlist ratchet** lands (§4a) — not the HostContract-based
   prohibition, which is not yet checkable.
3. The allowlist **is** the committed debt inventory (§4b); its count is printed.
4. Every known finding is classified *architecture debt* vs *v5-observable
   incorrect behaviour*; the observable ones are fixed as bounded leaf fixes or
   their capability claims are downgraded. **`contractFor` (§3b) is one of these
   and is currently unfixed.** Raised as [[RIG-134]].
5. No semantic-model runtime enters target repositories — the model, the
   interpreter and the generators are authoring/build concerns in this repo,
   emitting only markdown/instruction files. Added to [[RIG-132]]'s acceptance,
   where it also satisfies the standing Tier-1 markdown-only rule.

Then ship.
