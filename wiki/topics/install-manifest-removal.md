# Install manifest and removal

## What it is

Rig records repository mutations in `.rig/install-manifest.jsonl`, an
append-only pending/applied journal. The same journal drives resume and reverse
removal for bootstrap, catalogue apply, and CI writes. A legacy JSON file may be
emitted as a compatibility projection, but it is not a second authority.

## Current contract

Every pending record lands before its mutation and carries the relative path,
ownership, transaction kind, preimage digest, and desired digest. The applied
record with the same sequence carries the observed result digest. Install-state
records start incomplete and end complete. After a crash, desired bytes mean the
write landed and can be reconciled; preimage bytes mean it can be retried; any
third state blocks by path.

All repository paths pass through one symlink-aware containment guard. Lexical
traversal, absolute paths, and any existing symlink ancestor that resolves
outside the target are refused before reading, writing, or deleting. Static
regressions cover resume, uninstall, coverage application, remediation,
payload, and CI mutations.

Removal walks the last record for each sequence in reverse. It deletes only
unchanged Rig-owned output, removes recorded managed lines/blocks, preserves
later user edits as named best-effort cases, ignores remediation transactions,
restores a chained pre-commit hook, removes only install-ID-attributed global
entries, and consumes both current JSONL and historical JSON manifests. A
global-write entry that cannot be unregistered (OpenClaw `mcp unset` failure,
including when the user already ran the vendor command) keeps that entry's
runtime path and reports best-effort; it does **not** skip the rest of the
removal walk. The shipping `uninstall` command writes removal evidence and
asks `verifyRemoval` to confirm the filesystem-walk half of verified-clean vs
best-effort. Reports and user-owned policy files survive ordinary removal;
`--purge` lists reports/run history before deleting those usage artifacts and
still preserves the user policy.

Install writes a managed `.gitignore` block covering `reports/rig/` (stripped
on uninstall) and stores replace-preimages under `git rev-parse --git-path
rig/preimages/<digest>` so credential-bearing backups are not committable.

## Why it is this way

Removal is product behavior, not cleanup. Record-before-mutate makes every
landed write discoverable after interruption; shared containment prevents a
repository-controlled symlink or journal path from extending Rig's authority
beyond the selected target.

## Authorities and sources

- Frozen lifecycle intent: [business specification](../gate1/business-spec.md)
- Working mechanism: [technical specification](../gate2/technical-spec.md#76-install-manifest-resume-and-removal)
- Original lifecycle ruling: [advanced grilling](../sources/logs/advanced-grilling.md)
- Production findings: [intent-owner trace](../reasoning/2026-08-23-production-release-blockers.md)

## What is still open

The round-2 uninstall-loop, preimage-store, and resume/verify wiring are in
the worktree. Round-3 review still flags two uninstallers, purge/manifest
asymmetry, unjournaled linked-worktree hooks, and silent JSONL skips
([round-3 receipt](../reasoning/2026-08-25-rig120-review-round3-receipt.md),
[[RIG-125]], [[RIG-127]]).
