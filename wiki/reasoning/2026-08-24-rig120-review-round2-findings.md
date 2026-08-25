# RIG-120 — second independent review round, verbatim findings + verification notes

Recorded so this can resume cold. Nothing here is committed to the branch yet.

## Round 1 (fixed)

Independent review on the pre-fix worktree found one major, confirmed-real
defect: `registerOpenClawMcp` in `rig/lib/openclaw-mcp.js` wrote a `pending`
global-write ledger entry *before* running `npm ci` for the bundled MCP
runtime, and never cleaned that entry up if `npm ci` failed. Consequence,
verified by reading `rig/lib/lifecycle.js` uninstall: a failed dependency
install left a ledger entry that `removeOpenClawMcp` could never mark
removed (the server was never actually registered), which set `stopped =
true` and skipped uninstall's *entire* removal loop — not just the OpenClaw
piece. A retry install was also permanently refused (`refusing to overwrite
changed OpenClaw server`).

**Fix applied and verified:** `rig/lib/openclaw-mcp.js` now wraps the
npm-ci/copy block in try/catch; on any failure it restores the ledger entry
to its pre-attempt state (removes it if this was a fresh install, restores
`state: 'applied'` if this was a re-run over an already-working install)
before rethrowing. Added two regression cases to
`tests/release-blockers.test.js`: uninstall succeeds after a failed npm
install, and a subsequent install attempt succeeds. Full gate green: 426
root / 15 pi-extension / 6 rig-mcp, all passing.

## Round 2 (found, NOT yet fixed) — review rejected the receipt again

Ran the review again on the round-1-fixed worktree. It failed with three
major and three minor findings. I independently verified all three majors by
reading the actual code; they are real, not review noise.

### Major 1 — CONFIRMED, not fixed
**`rig/lib/lifecycle.js` `uninstall()`, the `stopped` flag.**
`if (!stopped) for (const record of records) { ... }` wraps the *entire*
removal loop. Any single global-write entry that can't be removed (OpenClaw
kind only, currently) sets `stopped = true`, which skips removing every
other manifest-owned file — hooks, CI adapters, grafted instruction blocks,
everything — not just the runtime the unremovable entry still points at.
`preservePrefixes` (built to protect exactly that one runtime path) is dead
code, since the loop that would consult it never runs once `stopped` is
true. This also fires for the ordinary case where a user runs
`openclaw mcp unset` themselves outside Rig.

**Fix shape (not yet written):** stop gating the whole loop on `stopped`;
instead skip only records whose path falls under `preservePrefixes` inside
the loop (the mechanism already exists, just needs to actually run).

### Major 2 — CONFIRMED, not fixed — security-relevant
**Preimage byte store lives at a trackable, committable path; no
`.gitignore` protection exists at all.**
`rig/lib/payload.js:171-175` (line numbers as of the round-1 fix) writes the
pre-modification bytes of every touched user-owned file to
`containedPath(target, '.rig/preimages/<digest>')` — i.e. inside the working
tree, at an ordinary path `git add` would pick up. `wiki/gate2/technical-spec.md`
lines 540-544 explicitly require this store to live under the clone-local
directory returned by `git rev-parse --git-path rig` (the `gitPath()` helper
already exists and is used elsewhere, e.g. `rig/lib/openclaw-mcp.js`
`installId()`), specifically *because* a preimage of a user's config file can
contain that user's credentials. Separately, `AT-REPORT-1` requires a managed
`.gitignore` block that install adds and uninstall removes, covering
`reports/rig/` — grepped the whole `rig/lib/` tree; the only `.gitignore`
writer that exists is `rig/lib/credentials.js` `gitignoreEnv()`, which only
ever touches `.env`/`.env.example`. Nothing gitignores `reports/rig/` or
`.rig/preimages/`.

**Fix shape (not yet written):**
1. Change the preimage write in `payload.js` to resolve through `gitPath(target, 'rig/preimages/<digest>')` with the same target-local fallback pattern `openclaw-mcp.js`'s `installId()` uses when `git rev-parse` fails (non-git target, some test fixtures).
2. Add a managed `.gitignore` block for `reports/rig/` written during install and stripped during uninstall (the codebase already has a managed-block pattern used elsewhere in `lifecycle.js` uninstall for `<!-- rig:start -->`/`<!-- rig:end -->` markers on `AGENTS.md`-style files — reuse that shape).

### Major 3 — CONFIRMED, but partially pre-existing, deliberately-deferred debt tied to the frozen oracle
**`resumeInstall` and `verifyRemoval` in `rig/lib/lifecycle.js` are standalone
implementations with no production caller.** Grepped `rig/materialize.js`,
`rig/lib/apply.js`, `rig/bootstrap.sh`, `rig/bin/rig`, `rig/lib/cli-advanced.js`
— none call either function. The real shipping resume behavior lives inline
inside `payload.js`'s `journalWriter` closure (the `prior?.state === 'pending'`
branches in `write()`), which duplicates `resumeInstall`'s logic rather than
sharing it. Real `uninstall()` computes its own `bestEffort`/`removed` split
inline and never calls `verifyRemoval` at all.

Important constraint found while investigating: `resumeInstall` already
carries a comment (lines ~61-64) explicitly acknowledging `interrupt_after`
is "a test-shaped hook still shipped in production" and says the proper fix
should wait "when that oracle case is re-signed" — i.e. a *previous* review
round already found this and deliberately deferred it, because
`tests/advanced-oracle.test.js` (the file containing `AT-INSTALL-1` and
`AT-UNINSTALL-2`) is one of the five files byte-pinned under the current
Gate 1 signature (confirmed via `wiki/gate1/testing-infrastructure.manifest`
and `node scripts/approve-gate1.js status`). **I cannot edit that test file
without invalidating the owner's signature** — that is the one boundary in
this whole ticket I will not cross without an explicit re-sign.

**Fix shape that stays inside the frozen test's current shape (not yet
written):** don't touch the test. Instead make the *production* code the
thing the test is already calling. Concretely: have `payload.js`'s resume
path (inside `runPayload`/`journalWriter`) delegate to (or be extracted into)
the same logic `resumeInstall` implements, rather than a parallel
reimplementation, and have real `uninstall()` call `verifyRemoval` (or its
filesystem-walk branch) to decide `verified_clean` vs `best_effort` instead
of computing that split inline. This makes the frozen test's direct calls to
`resumeInstall`/`verifyRemoval` actually exercise shipping code, without
changing the test's bytes. The `missing_markers` branch in `verifyRemoval`
is inherently synthetic (caller declares what's missing; nothing in
production would construct that input) and should stay as-is since the
frozen test exercises it directly — only the second branch (walk records,
check the filesystem) needs a real caller, and `uninstall()` is the natural
one.

### Minor findings (did not block the verdict on their own, worth fixing if time allows)
- Two byte-identical copies of the MCP server source (`rig-mcp/` and the new
  `rig/mcp-runtime/`) with no equality guard (`scripts/check-rule-copies.js`
  has no group for this pair, no `.rig/sync-map.json` entry). Drift risk: a
  fix to one won't ship to the other.
- `rig/lib/global-writes.js`'s four-host user-global MCP writer
  (windsurf/cline/hermes/codewhale) has no production caller yet — this is
  intentional per the wiki (gated behind RIG-110's roster decision), the
  review just flagged it's shipped ahead of any caller.
- A few acceptance cases (`AT-HOME-2`, `AT-PRESENCE-1`, `AT-PRESENCE-2`,
  `AT-CLAIM-1`) exercise pure helper functions rather than driving the real
  CLI end-to-end, the way the OpenClaw cases now do. Same "duplicate
  implementation" shape as Major 3, smaller blast radius.

## State as of pausing
- No commits made this session. Everything — the round-1 fix, its tests,
  plus all previously-uncommitted tickets — is still sitting in the working
  tree uncommitted.
- `wiki/sources/reviews/v5.0.0-release.review.json` does **not** exist — the
  round-2 review returned a fail verdict, and the wrapper only writes the
  receipt file on a passing verdict. There is currently no valid receipt on
  disk.
- Full gate was last confirmed green (426 root / 15 pi-extension / 6
  rig-mcp) immediately after the round-1 fix, before round-2 review ran.
  Round 2 found no test failures — only design/coverage gaps the frozen gate
  doesn't currently check for.

## Next steps to resume
1. Fix Major 1 (uninstall stopped-flag) — bounded, low-risk, no frozen-file contact.
2. Fix Major 2 (preimage location + `.gitignore` for `reports/rig/`) — bounded, no frozen-file contact, but security-relevant so verify carefully (test a preimage actually lands under `git rev-parse --git-path rig`, not the working tree, and that a real `git status`/`git add -A` in a fixture repo does not see it).
3. Fix Major 3 (wire `resumeInstall`/`verifyRemoval` into real production call sites) **without editing `tests/advanced-oracle.test.js`** — re-verify the exact byte hash in `wiki/gate1/testing-infrastructure.manifest` still matches after any refactor, since that file itself is unsigned-safe to touch only if its *content* doesn't change.
4. Rerun `npm test` (full gate must stay green).
5. Regenerate the independent review receipt (`node scripts/review-receipt.js ...`, same invocation as this round — see command in shell history / this file's sibling reasoning trace).
6. Only once that review passes does RIG-120 reach the point where the two remaining blockers are the owner-only ones already on record: the signer-class re-signing ceremony, and the explicit `v5.0.0` tag + publish. Neither of those can be done by an agent regardless of how clean the review comes back.
