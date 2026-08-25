# Branch code review — live snapshot (2026-08-25)

Recoverable process record. If this session crashes, resume from here.

## Mandate

Review the whole `qa-prod-finishing-up` branch vs `origin/prod`
(base `b54db94`, head `0b25d22`; 20 commits, 188 files) for **application
coherence and production readiness**, not just per-commit nits. Analyze the
whole codebase, including pre-existing defects carried along.

The intent owner splits findings into **two axes**:

1. **Structural issues** — defects in the *shape* of the product/process that
   would trap an AI SDLC in a circular loop (raise tickets → resolve →
   re-review → more tickets, forever). We want these found and killed so the
   product converges. Examples of the shape: duplicated code paths that must be
   kept in agreement by hand, per-host special-case tables that breed
   divergence, review/gate mechanics that regenerate work.
2. **Deliverability issues** — concrete gaps to a coherent, production-ready
   product from the get-go: clean install, clean uninstall, smooth interactive
   onboarding, correct per-host delivery. For any host capability we claim we
   *cannot* deliver, we want an official-doc citation proving the gap is real
   (upstream limitation), not an unverified assumption.

## Method

- Three background reviewers (report-only) read the diff + current state:
  install/uninstall lifecycle; onboarding UX; host/MCP delivery correctness.
- Coordinator verifies host-MCP deliverability claims in
  `rig/lib/host-capabilities.js` REGISTRY against official docs (WebFetch).
- Findings clustered into a small number of RIG tickets by class (next id
  RIG-125). Documentation-class issues become one ticket with sub-items, not
  one ticket per instance. Structural vs deliverability kept separate.

## Deliverability citation checks (coordinator)

REGISTRY (`rig/lib/host-capabilities.js`) pins one official citation per host.
Verifying the load-bearing / doubtful ones:

| Host | Claim in code | Official-doc check | Verdict |
|---|---|---|---|
| copilot (VS Code) | mcp `.vscode/mcp.json`, key `servers` | VS Code docs: workspace file is `.vscode/mcp.json`, top-level key `servers` | ✅ CORRECT |
| copilot-cli | mcp `.github/mcp.json`, key `mcpServers` | GitHub docs: project-level `.github/mcp.json` (or `.mcp.json`) accepted; `mcpServers` valid | ✅ CORRECT |
| antigravity | project `.agents/mcp_config.json` unreliable (CLI issue #60); manual user-global step | Issue #60 CONFIRMED real (github.com/google-antigravity/antigravity-cli/issues/60); IDE docs confirm it reads BOTH `~/.gemini/config/mcp_config.json` and project `.agents/mcp_config.json`; HOME path works for CLI+IDE. Manual-step decision SOUND. ✅ (minor: code comment #60 wording says ignored path is `.antigravitycli/mcp_config.json`, not `.agents/`) |
| pi | mcp `unsupported` "refused by design", cite pi.dev/docs/latest/skills | ❌ CLAIM UNSUPPORTED. pi DOES support MCP via extension (`pi.dev/packages/pi-mcp-extension`, stdio/SSE/HTTP/WS, per-project + global). Cited `/skills` page does not document any MCP refusal. Accurate statement is "no first-party MCP config surface; MCP only via third-party extension" — not "refused by design". Deliverability-citation finding. |
| openclaw | `~/.openclaw/openclaw.json`, `mcp.servers`, `openclaw mcp set` | ✅ CORRECT (docs.openclaw.ai/cli/mcp: `openclaw mcp set`, servers nest under `mcp.servers`) |
| cline | mcp `~/.cline/data/settings/cline_mcp_settings.json` user-global | ✅ CORRECT (docs.cline.bot/cline-cli/configuration) |
| codewhale | `~/.deepseek/mcp.json`; `DEEPSEEK_MCP_CONFIG` repo-redirect | ✅ delivery WORKS: CodeWhale accepts BOTH `servers` and `mcpServers`; default `~/.codewhale/mcp.json`, fallback `~/.deepseek/mcp.json`, `DEEPSEEK_MCP_CONFIG` env override real (github.com/Hmbown/CodeWhale docs/MCP.md). So the key "mismatch" is harmless. Remaining defect is COHERENCE: the emitted host-contract advertises `user_global ~/.deepseek/mcp.json` while Rig actually writes repo `.codewhale/mcp.json`. |

### Citation-audit conclusion (partial)
Copilot (both), Cline, OpenClaw, Antigravity all verify correct. The one
substantive deliverability-citation defect found so far: **pi is marked
MCP-unsupported / "refused by design" but the cited page doesn't say that and
pi in fact supports MCP via a third-party extension.** This is the exact class
the owner flagged: a claimed non-deliverable whose official-doc proof is
missing/wrong. Ticket it in a citation-accuracy class, and audit whether any
other REGISTRY citation is a landing page that doesn't substantiate its axis
claim (structural risk: citations were not machine-checked against the claim).

## Structural observations so far (coordinator, unverified draft)

- `rig/lib/mcp-hosts.js` layers three hand-maintained override tables over the
  REGISTRY: `AUTO_WRITE_OVERRIDE`, `FILE_OVERRIDE`, `LEGACY_FILE`. Plus the
  wiki records that the "two code paths" (legacy `renderers.js` vs catalogue
  descriptor) previously diverged and were reconciled. A single source of truth
  wrapped in per-host exceptions and read by two paths is the classic shape
  that regenerates divergence bugs — a structural-loop candidate. Verify with
  the host/MCP reviewer's path-vs-path finding before ticketing.

## Reviewer status

- install/uninstall lifecycle — **DONE** (findings below)
- onboarding UX — **DONE** (findings below)
- host/MCP delivery + REGISTRY table — running

## Install/uninstall reviewer findings (received)

Positive: host filtering is clean (no fabricated trees for unselected hosts);
runtime/code never leaks into a default markdown install; journal CAS/third-state
is sound; path containment enforced everywhere; `install.sh` sanitizes the tag.
So **"clean install lands the right files for the right hosts" largely holds.**
The failures are all on **"clean uninstall fully reverses"** and on a structural
split.

**U-STRUCT (Important, structural — headline).** Two shipping uninstallers
reachable from the same installed binary that disagree on what an install is:
`rig uninstall` → `lifecycle.js` (journal-based, documented/tested) vs
`rig --uninstall` → `uninstall.js` (receipt-based, legacy). Every uninstall fix
must be made twice or they re-diverge — loop generator.

Deliverability defects (all leave orphans / incomplete reversal; most
pre-existing, uncovered because no test does a real install→uninstall roundtrip):
- **U1 (Imp):** `rig --uninstall` flag after a default (receipt-less) bootstrap
  removes almost nothing — reads only the receipt, ignores the journal
  (`uninstall.js`, `materialize.js:36-37`).
- **U2 (Imp):** non-purge uninstall `rmSync`s the journal even when files were
  retained best-effort (`lifecycle.js:250-254`) → retained file becomes a
  record-less permanent orphan; second uninstall has nothing to retry from.
- **U3 (Imp):** `--purge` (the "thorough" mode) leaves the install manifest on
  disk — deletion lives only in the non-purge branch (`lifecycle.js:246-255`).
- **U4 (Imp):** `.rig/preimages/<digest>` backups written un-journaled
  (`payload.js:171-176`), never read back, never removed → permanent orphans;
  the bootstrap test even filters them out, so the leak is known.
- **U5 (Imp):** linked-worktree apply renames/writes the pre-commit hook with
  plain fs, un-journaled (`apply.js:475-481`) → uninstall never restores the
  user's original hook; affects every worktree.
- **U6 (Imp):** Rig-created instruction files (AGENTS.md/GEMINI.md/copilot/
  CLAUDE.md via ensure_line) left as empty orphans after managed-line strip
  (`lifecycle.js:206-210`).
- **U7 (Min):** journal uninstaller never rmdirs emptied dirs (fabricated host
  trees `.claude/skills/…`, `.rig/` survive empty).
- **U8 (Min):** corrupted *middle* journal line silently dropped
  (`lifecycle.js:19`, `payload.js:122-125`) → its file never reversed/reported.
- **U9 (Min):** missing `openclaw` CLI at uninstall short-circuits ALL local
  removal + manifest cleanup (`lifecycle.js:162-186`) → routine tool-absence
  makes uninstall a near no-op. Introduced/expanded this branch.
- **U10 (Min):** legacy uninstaller hook-restore is worktree-blind; `.rig/
  install-id` orphaned by both uninstallers.

Reviewer also flagged host-path deliverability claims to verify (INSTRUCTION_ONLY
list, antigravity co-reads `.agents/skills`, guard.js pre-commit chaining model,
openclaw CLI surface) — overlaps host/MCP reviewer; coordinator will fold in.

## Onboarding reviewer findings (received)

**O1 (Critical, deliverability + structural — headline).** The printed
post-bootstrap next-step sequence (`rig/bootstrap.sh:124-134`, `--with-runtime`)
is not runnable as printed. `recommend`/`plan`/`apply` require inputs that no
printed step produces: `review.json` (needs a `verdict`; `inspect` emits none —
`inspect.js:146-155` vs `validateReview` `catalog.js:116-122`), `rig.json`
selection manifest (distinct from the `menu.json` `recommend` emits), and
`approval.json`. The wiki's named "host review" stage that would turn
inspection → verdict-bearing review is **not a subcommand** at all
(`cli-advanced.js:16`; `adoptionVerdict` in `inspect.js:157` is wired to
nothing). So the documented `inspect → host review → recommend → plan → apply
→ check` flow dead-ends after `inspect`. Also the inspect line prints a literal
`--host <host-id>` placeholder that runs verbatim. This is both a deliverability
gap (onboarding not runnable end-to-end) and structural (a missing pipeline
stage the docs assume exists).

**O2 (Important, deliverability).** Antigravity manual MCP step is only rendered
by the legacy Basic path (`materialize.js:50`, `--manifest config.json`), never
by the staged/`--with-runtime` onboarding a real user follows (`apply.js` does
no MCP/credential rendering; bootstrap only runs `runPayload`). So the
"first-class, not buried" manual MCP step is buried for the target flow.

**O3 (Important, deliverability).** `rig check --host antigravity` with no
receipt (the staged/runtime case) falls back to only checking a `rig`-named
server exists (`credentials.js:99-128`), never comparing to what onboarding told
the user to paste → false pass on a stray `rig` entry, false fail on a correctly
pasted non-`rig`-named server.

**O4 (Minor).** Final `rig check` prints nothing on success (`checks.js`
reports are failure-only) — onboarding's last step gives no "all good"
confirmation; can't tell success from no-op.

**O5 (Minor).** `rig/bin/rig` wrapper only resolves post-install (path coupling).

Reviewer also flagged (I verified separately): pi MCP claim, Antigravity paths,
OpenClaw opt-in being CLI-automatic (no manual check, `verifyManualMcp` throws
for non-antigravity) — consistent but means "OpenClaw manual verification"
doesn't exist as a check.

## Host/MCP reviewer findings (received)

Confirms the structural hypothesis: **the catalogue path does NOT read
`MCP_HOSTS`** — only `renderers.js` does. So RIG-104's "unified both paths"
resolution is not real. Concrete divergences: codewhale (path+scope), antigravity
(descriptor advertises a repo auto-write that never happens), openclaw JSON5
clobber via naive `JSON.parse`→`{}`, hermes key mismatch, cline/codewhale double
citations. `mergeMcpEntry` idempotency + sibling-preservation otherwise correct
for every well-formed shape; global attributed writer/remover clean. Full 19-host
disposition table captured in the reviewer report (folded into RIG-128/129).

## META finding (drives RIG-125)

The board marks RIG-104, RIG-105, RIG-107 Done/Committed, but review shows their
acceptance is unmet in shipped code. That "Done-but-not-delivered" pattern is the
review→ticket→re-review loop the owner wants killed. Root cause is structural:
one fact defined in several places + acceptance tests that encode the mechanism,
not the end-to-end property.

## DONE — tickets raised (2026-08-25)

All findings clustered by class; documentation issues clubbed into one; structural
kept separate from deliverability. Report-only review — no code changed, no fixes
applied, nothing signed.

- **[[RIG-125]]** STRUCTURAL (loop-breaker) — parallel sources of truth + no
  equivalence test; RIG-104/105/107 Done-but-not-delivered.
- **[[RIG-126]]** DELIVERABILITY — onboarding not runnable end-to-end (O1–O5).
- **[[RIG-127]]** DELIVERABILITY — uninstall orphan cluster (U1–U10).
- **[[RIG-128]]** DELIVERABILITY — MCP emitted-contract accuracy + repo write
  clobber (host/MCP findings 1–8).
- **[[RIG-129]]** DOCUMENTATION/EVIDENCE (clubbed) — citation audit; pi false
  claim; verified-correct citations recorded as evidence.

Recommended fix order: RIG-125 first (adds the property tests that stop the
loop), then RIG-126/127/128 under those tests, RIG-129 alongside. All are OPEN
and un-triaged; none is approved for implementation yet.
