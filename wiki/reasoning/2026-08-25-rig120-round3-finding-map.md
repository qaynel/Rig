---
date: 2026-08-25
source: agent
topics: distribution-and-release, install-manifest-removal, onboarding-flow, review-receipts, host-and-ci-coverage
decisions:
---

Offboard of the round-3 independent-receipt fail so a later session does not
re-derive it. Verbatim reviewer JSON stays in
[[2026-08-25-rig120-review-round3-receipt]]. This page is the **finding →
ticket map**, what the RIG-120 round-2 fixes did and did not change, and the
next-agent playbook.

Do **not** file new ticket IDs for these eight findings. They are the
already-open [[RIG-125]] / [[RIG-126]] / [[RIG-127]] / [[RIG-128]] cluster
from [[2026-08-25-branch-code-review-snapshot]]. Minting duplicates is the
loop [[RIG-125]] exists to stop.

## These were not introduced by the RIG-120 round-2 fixes

The assigned round-2 majors (uninstall `stopped` gating the whole loop;
committable `.rig/preimages/`; `resumeInstall`/`verifyRemoval` with no
production caller) were fixed in this worktree and **did not reappear** in
the receipt. The eight findings below were already written as sub-items on
125–128 earlier the same day, before those three fixes.

One previously listed item was **improved** by the uninstall-loop fix:
[[RIG-127]] §127.9 (missing `openclaw` CLI used to skip *all* local
removal). That is no longer true.

## Finding → ticket map

| Receipt severity | Anchor (reviewer) | Already-open home | Sub-id |
|---|---|---|---|
| blocker | `rig/bootstrap.sh` printed inspect→recommend→plan→apply; inspect emits no `review.json`; `rig.json` and `approval.json` have no producer; literal `--host <host-id>` | [[RIG-126]] | 126.1 (also [[RIG-125]] loop item 2 / “Done” RIG-107) |
| major | two uninstallers: `materialize.js --uninstall` → `uninstall.js` vs `uninstall` subcommand → `lifecycle.js` | [[RIG-125]] + [[RIG-127]] | 125 “one uninstall authority”; 127.1 |
| major | non-purge uninstall deletes the journal when `stopped` is false even if files were retained best-effort; `--purge` never deletes the journal | [[RIG-127]] | 127.2, 127.3 |
| major | `apply.js` linked-worktree hook rename/write bypasses `writeOwned` and the journal | [[RIG-127]] | 127.5 |
| major | `readManifest` swallows every unparsable JSONL line (`damaged final line`) | [[RIG-127]] | 127.8 — **promoted** from minor in the branch review to major in this receipt |
| major | MCP disposition split across `host-capabilities.js` REGISTRY, `mcp-hosts.js` override tables, `renderers.js`; catalogue path does not read the same table | [[RIG-125]] + [[RIG-128]] | 125 loop item 1 / “Done” RIG-104; 128.1–128.3 |
| minor | `managed_line` strip leaves an empty user-visible file | [[RIG-127]] | 127.6 |
| minor | no installed-binary inspect→apply→uninstall roundtrip, so the rest stay green | [[RIG-125]] | loop-breaker tests 2 and 3 |

[[RIG-129]] (citation audit) was **not** in this receipt. Leave it on the
board; it does not block a passing receipt by itself.

## What the round-2 RIG-120 diff actually changed

Touched: `rig/lib/lifecycle.js`, `rig/lib/payload.js`,
`tests/release-blockers.test.js` (not the frozen oracle).

- Uninstall **removal loop** no longer wrapped in `if (!stopped)`.
  `preservePrefixes` now runs per record. Manifest/purge still gated on
  `stopped` — that leftover *is* 127.2 / 127.3, not a new bug.
- Preimages: `gitPath(target, 'rig/preimages/<digest>')` with
  `.rig/preimages/` fallback. 127.4’s *committable worktree path* is
  addressed; the bytes are still write-only / unjournaled.
- Install writes a managed `.gitignore` block `reports/rig/` (stripped on
  uninstall).
- `journalWriter` pending-resume calls `resumeInstall({ emit_state: false })`.
- `uninstall()` calls `verifyRemoval` on records it actually tried to
  `rmSync`.

Frozen `tests/advanced-oracle.test.js` hash still
`ffd5041a3ea91860a05a849aeee61d70e0bd5a1f0acffc8d341996a9f309cc58`.

Gate at receipt time: 438 root / 15 pi-extension / 6 rig-mcp.

Receipt command (do not reuse the same `--author-context` without
`--force-rereview`; that UUID is capped):

```
AUTHOR_CONTEXT=$(uuidgen | tr '[:upper:]' '[:lower:]')
node scripts/review-receipt.js \
  --target wiki/gate2/technical-spec.md \
  --implementation-root "$PWD" \
  --base origin/prod \
  --model gpt-5.6-sol \
  --reviewer codex \
  --author-context "$AUTHOR_CONTEXT" \
  --gate1 wiki/gate1/business-spec.md,wiki/gate1/acceptance.md \
  --out wiki/sources/reviews/v5.0.0-release.review.json
```

Failed context: `ca5eb582-d22b-49f0-840e-5ac17c78874c`. Attempts file:
`wiki/sources/reviews/v5.0.0-release.review.json.attempts.json`.

## Next-agent playbook (only after the owner approves implementing this cluster)

Order is the loop-breaker, then the two deliverability tickets under those
tests. Do not start 126/127 without the 125 tests or the next review will
re-open “Done”.

1. **[[RIG-125]] first.** Add (a) MCP `{disposition, autoWrite, file, key}`
   equivalence across renderer vs emitted host-contract for all 19 hosts;
   (b) `--uninstall` delegates to the journal path, or the flag is removed;
   (c) a real bootstrap-install → `uninstall` → “tree is clean” test;
   (d) a test that runs the *printed* inspect→…→check sequence to a green
   check. Then collapse MCP consumers onto one table.
2. **[[RIG-126]]** under test (d): make the printed workflow actually
   produce `review.json` / `rig.json` / `approval.json` (or stop printing
   commands that have no producer). Host-review stage or collapse the
   chain. Antigravity manual step on the staged path (126.2–126.4).
3. **[[RIG-127]]** under test (c): keep the journal while best-effort
   files remain; delete the journal in `--purge` too; journal the
   linked-worktree hook write; fail closed on a damaged *middle* JSONL
   line; delete a Rig-created file when managed-line strip empties it.
4. **[[RIG-128]]** concrete descriptor/write-safety bugs once the single
   table exists.
5. Full `npm test`, then a **fresh** author-context receipt (do not reuse
   the capped UUID). Owner re-sign and `v5.0.0` tag remain owner-only.

Do not edit `tests/advanced-oracle.test.js` without an owner re-sign.
