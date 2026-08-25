---
date: 2026-08-25
source: review
topics: distribution-and-release, install-manifest-removal, review-receipts, onboarding-flow
decisions:
---

Round-3 independent release review, after the three round-2 majors were
fixed. Wrapper invocation (same as the prior Codex round):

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

Author-context used: `ca5eb582-d22b-49f0-840e-5ac17c78874c`.
Verdict: fail. No receipt file written (wrapper only writes on pass).
Sibling attempts file: `wiki/sources/reviews/v5.0.0-release.review.json.attempts.json`.

The original three round-2 majors did **not** reappear. The new findings
match the already-filed RIG-125 / RIG-126 / RIG-127 cluster from the
2026-08-25 branch code review.

## Verbatim findings

```json
{
  "verdict": "fail",
  "findings": [
    {
      "severity": "blocker",
      "category": "coverage",
      "anchor": "rig/bootstrap.sh runtime workflow and rig/lib/cli-advanced.js staged commands",
      "detail": "The installed workflow prints inspect → recommend → plan → apply, but inspect emits no verdict-bearing review, recommend requires review.json, plan additionally requires a separately authored rig.json, and apply requires approval.json. No printed or callable stage converts inspection into the required host review or produces the user selection and exact-plan approval. The literal `--host <host-id>` placeholder is also emitted. A stranger following the shipping entry point dead-ends immediately after inspection."
    },
    {
      "severity": "major",
      "category": "architecture",
      "anchor": "rig/materialize.js --uninstall versus rig/lib/cli-advanced.js uninstall",
      "detail": "The same installed product exposes two uninstallers with incompatible ownership models. `--uninstall` calls the receipt-based legacy implementation, while the `uninstall` subcommand calls the journal-based lifecycle implementation. A default payload install can be journaled without a legacy receipt, so the legacy route removes almost nothing. Fixes must currently be duplicated across both paths."
    },
    {
      "severity": "major",
      "category": "correctness",
      "anchor": "rig/lib/lifecycle.js uninstall manifest cleanup",
      "detail": "After best-effort retention, non-purge uninstall still removes `.rig/install-manifest.jsonl` whenever OpenClaw did not set `stopped`. Retained files then become recordless permanent orphans with no safe retry path. Conversely, `--purge` deletes usage artifacts but executes neither manifest-deletion branch, leaving installation state behind."
    },
    {
      "severity": "major",
      "category": "correctness",
      "anchor": "rig/lib/apply.js linked-worktree pre-commit hook branch",
      "detail": "When Git's hooks directory lies outside the worktree, apply directly renames the user's hook and writes Rig's shim while explicitly bypassing `writeOwned` and the install journal. Uninstall therefore cannot prove ownership or restore that mutation, contradicting the requirement that every write be recorded when made and reversed through one teardown path."
    },
    {
      "severity": "major",
      "category": "correctness",
      "anchor": "rig/lib/lifecycle.js readManifest",
      "detail": "Every unparsable JSONL line is silently ignored under the comment `damaged final line`; the implementation does not verify that damage is confined to the final truncated line. Corruption of a middle applied record erases the corresponding mutation from resume and uninstall, allowing duplication, conflict, or an unreported orphan."
    },
    {
      "severity": "major",
      "category": "architecture",
      "anchor": "rig/lib/host-capabilities.js, rig/lib/mcp-hosts.js, and rig/lib/renderers.js",
      "detail": "Host MCP behavior is distributed across the registry, three override tables, and legacy renderer logic; the catalogue path does not consume the same canonical MCP table as the legacy path. Concrete descriptors can therefore disagree about path, scope, key shape, or whether a write occurs, violating the one-uniform-path contract and making byte-landing tests incapable of proving both shipping paths together."
    },
    {
      "severity": "minor",
      "category": "correctness",
      "anchor": "rig/lib/lifecycle.js managed-line removal",
      "detail": "Removing the sole managed line from a file Rig created leaves an empty user-visible file instead of deleting the manifest-owned file. This leaves empty AGENTS.md or host instruction files after uninstall."
    },
    {
      "severity": "minor",
      "category": "testability",
      "anchor": "tests covering lifecycle and onboarding",
      "detail": "The tests exercise lifecycle helpers and hand-constructed review, selection, and approval artifacts, but no test drives the installed binary through a complete inspect-to-apply-to-uninstall round trip. Consequently the dead onboarding handoff, competing uninstall entry points, unjournaled linked-worktree hook, and asymmetric manifest cleanup remain green."
    }
  ],
  "unresolved": []
}
```

## Gate at the time of this review

438 root / 15 pi-extension / 6 rig-mcp, all passing. Frozen
`tests/advanced-oracle.test.js` hash still
`ffd5041a3ea91860a05a849aeee61d70e0bd5a1f0acffc8d341996a9f309cc58`.
No owner re-sign or tag was attempted.
