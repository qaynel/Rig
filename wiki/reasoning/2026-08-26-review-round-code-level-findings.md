---
date: 2026-08-26
source: review
topics: enforcement-and-git-dispatch-wiring, host-and-ci-coverage, testing-strategy, distribution-and-release
decisions:
---

Owner asked to re-review the pulled-in pre-v5 work ("try again") after the
2026-08-25 gate-red finding. `npm test` reproduces identically:
449/475 passing, the same 26 titles failing, same five Coding-column tickets
accountable ([[2026-08-25-prev5-gate-runbook-and-classification]]). This trace
goes one level deeper — a four-axis review (spec/scope, correctness/structural
safety, architectural smells, test gaps) run as four independent fresh-context
passes, each verified against the actual file contents before being accepted
here.

## Axis 1 — Spec and scope (against Gate 1/2 and each ticket's own acceptance table)

No scope creep and no weakened/altered acceptance tests found — every ticket's
committed test file matches what its packet specifies. The uniform defect is
structural: **the test half of each ticket's packet was committed; the
implementation half mostly was not.** Confirmed per ticket:

- [[RIG-131]] — `scripts/check-ticket-traceability.js` does not exist. The
  mechanism meant to stop a card being marked Done without a real green test
  is itself not built — the failure mode it exists to close.
- [[RIG-126]] — no `host-review`/`select` dispatch case anywhere in
  `rig/lib/cli-advanced.js`; running either prints `rig: unknown argument`.
  Staged Antigravity manual-entry render (`.rig/mcp-setup.md`) still not
  written.
- [[RIG-128]]/[[RIG-134]] — `contractFor` in `rig/lib/host-capabilities.js`
  (~line 223) still reads `caps.mcp_config`/`caps.surfaces` directly instead
  of going through `rig/lib/mcp-hosts.js`'s override table, so the descriptor
  it emits still contradicts the writer for antigravity/codewhale/pi — the
  exact bug the parity test was built to catch, confirmed still red by
  reading the function, not just the test output.
- [[RIG-129]] — `host-capabilities.js` (~line 138) still cites
  `pi.dev/docs/latest/skills` with no mention of the extension path.
- [[RIG-127]] — uncommitted `rig/lib/lifecycle.js` changes (`verifyRemoval`
  wiring) are a genuine partial start but still only pass 1/7 roundtrip
  cases.

Residual scope risk, not a defect: [[RIG-132]]'s pre-v5 ratchet artifact
(committed allowlist/debt-inventory file) is also missing, so the debt-count
freeze [[RIG-134]] depends on has no enforcement either.

## Axis 2 — Correctness and structural safety

One of the two candidate "new" findings here turned out to already be
tracked; one is genuinely new.

- **Not new — already tracked as [[RIG-128]] 128.4/128.5, verified still
  true.** `mergeJson()` in `rig/lib/renderers.js:11-23` (the writer behind
  `mergeMcpEntry`/`setAtPath`, routed to by every Tier-A auto-write host —
  claude, cursor, opencode, gemini, kiro, devin, openclaw, codewhale, swival,
  copilot-cli) swallows any `JSON.parse` failure and resets to `{}`, silently
  discarding the user's file content on the next write. [[RIG-128]] already
  names this verbatim (128.5: "the repo merge writer is strictly less safe
  than the global one") and its own committed test
  (`repo-mcp-write-safety.test.js` "an invalid repository MCP file is left
  byte-identical") is already in the known-failing set. No new sub-finding
  needed; this pass just re-confirms the code still matches the ticket's
  description.
- **New, high-severity — uninstall can hard-crash on a corrupted legacy
  global config.** `removeGlobalConfig()` in `rig/lib/global-writes.js:198-205`
  calls raw `JSON.parse` with no try/catch, invoked unguarded from both
  `rig/lib/lifecycle.js:171` (`uninstall()`) and `rig/lib/uninstall.js:1875`
  (`removeGlobalWrites()`). A corrupted global file throws uncaught,
  aborting before uninstall evidence is written and before the rest of the
  journal is processed. Sibling functions for the same failure mode
  (`removeGlobalMcp`, `mergeHostGlobalMcp`) already catch it — this one
  doesn't. Belongs under [[RIG-127]]'s journal-based rollback scope; no
  existing sub-finding names it.
- **New, medium-severity — legacy pre-RIG-104 managed-block records
  over-strip on uninstall.** `rig/lib/lifecycle.js:210-224`: a record with no
  block name (pre-dating the `managed_block` naming) falls back to a wildcard
  regex matching *any* `rig:...:start/end` block in the file, not just the
  one the record owns. An old install upgraded then uninstalled on this
  branch could delete an unrelated managed block it never wrote. Belongs
  under [[RIG-127]]; distinct from the already-tracked 127.6 (empty-file
  orphans).
- Confirmed clean: no shell/command injection (`spawnSync` calls all use
  array argv, `shell: false`); `containedPath()` path-safety check is
  correct; the pi host's `unsupported` disposition resolves correctly through
  `mcp-hosts.js` (only `contractFor`'s independent copy of the same policy is
  wrong — see axis 1/3).
- Low, non-blocking: `verifyRemoval()` re-checks `fs.existsSync` on records
  deleted moments earlier in the same synchronous loop — a no-op safety net,
  harmless.

## Axis 3 — Architectural smells

- **New, high-severity — `rig/mcp-runtime/` is an unrequested duplicate of
  the existing `rig-mcp/` package tree, and the duplicate has already
  diverged.** Introduced in commit `716875c`
  ([[2026-08-24-openclaw-global-mcp-opt-in-request]]'s implementation):
  `rig/mcp-runtime/{index.js,instructions.js,package.json,package-lock.json}`
  are byte-identical copies of `rig-mcp/`'s files (confirmed via `diff`), and
  a second copy of the shared instruction builder was made at
  `rig/mcp-runtime/runtime-hooks/rig-instructions.js` (installed to
  `.rig/runtime/hooks/` per `rig/manifest.json:67-68`) instead of pointing at
  the canonical `hooks/rig-instructions.js`. **Confirmed by diff: the copy has
  already fallen out of sync** — 66 lines against the canonical 94, missing
  the entire Persistence, Output, "When NOT to be lazy", and Boundaries
  sections. OpenClaw hosts receiving Rig via `--openclaw-mcp` get materially
  weaker instructions than every other host today, and no test catches it.
  Additionally `rig/mcp-runtime/instructions.js:7` does
  `require("../hooks/rig-instructions.js")`, which resolves to a
  non-existent `rig/hooks/` when run in place — confirmed by `ls`, the
  directory doesn't exist; it only works post-install because the manifest
  copy step happens to place a `hooks/` sibling next to it in the installed
  target. No ticket currently owns this; it postdates every ticket's written
  scope. Needs an owner decision: fold into an existing MCP-delivery ticket
  or open a new one.
- Re-confirms axis 1's [[RIG-128]]/[[RIG-134]] finding from the duplication
  angle: `rig/lib/mcp-hosts.js` (consumed by the writer) and
  `rig/lib/host-capabilities.js`'s `contractFor` (the descriptor emitter)
  independently encode the same per-host MCP policy and have drifted — the
  "duplicated instead of derived" pattern the parity test exists to catch,
  currently red.
- Low, non-blocking: `wiki/sources/reviews/v5.0.0-release.review.json.attempts.json`
  is a raw single-line tool-retry-state blob, referenced intentionally by
  [[2026-08-25-rig120-review-round3-receipt]] as an evidence pointer — not
  stray, but undocumented in its own directory. A one-line README would
  remove the ambiguity; not blocking.

## Axis 4 — Test gaps

Coverage is otherwise solid: every new test file exercises real process/
filesystem boundaries (actual CLI subprocess, real temp git repos, byte
comparison of files) with 1:1 title mapping to each ticket's acceptance
table; no tautological or mocked-away assertions found.

- **New, medium — the linked-worktree uninstall test never checks
  `.rig/install-id` is removed**, even though it already drives the exact
  command sequence that would catch a regression there for free (it only
  checks the hook file and `pre-commit.rig-chained`). The non-worktree
  roundtrip test does check this. Belongs under [[RIG-127]] (127.10 covers
  the worktree-blind hook-restore; this is the adjacent, currently-uncovered
  case in the same test).
- **New, low — [[RIG-132]]'s shipped ratchet test title
  ("the raw-registry ratchet rejects a new capability reader") diverges from
  the title named in its own packet ("a new raw capability reader fails the
  ratchet").** [[RIG-132]]'s acceptance section doesn't use the `→
  file::title` arrow format [[RIG-131]]'s traceability checker parses, so the
  checker won't catch this drift — a small crack in the mechanism the same
  branch is introducing to prevent exactly this kind of silent divergence.

## Bottom line

Nothing here overturns the 2026-08-25 finding — the gate is still correctly
red and no ticket overclaims on the board. What's new: one silent,
currently-untested crash risk (uninstall on a corrupted global config, now
127.11) and one already-diverged duplicate instruction bundle with no owning
ticket (the `rig/mcp-runtime/` copy) — both would ship real harm if this
branch went out as-is. 127.12 and the linked-worktree install-id gap are
minor additions to the same already-tracked cluster. The mcp-runtime
duplication needs an owner decision: fold into an existing ticket or open a
new one — nothing currently owns it.
