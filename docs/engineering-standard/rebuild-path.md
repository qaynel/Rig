# Rebuild recovery and downstream path

The owner authorised reconstruction from agreed surviving records on
2026-12-25. The replacement working design is local at
`wiki/specs/rebuild/design.md`, with `wiki/specs/rebuild/decisions.md` recording
provenance and `wiki/specs/rebuild/buildout/README.md` mapping stage dependencies
and proving targets. It is clearly labelled reconstruction; the original missing prose
has not been recovered. It creates no approval or passing-test evidence.

Durable sources:

- [Merged 127-row contract](https://github.com/qaynel/Rig/tree/8720def289748fc2d7493bfbcf8912761b3edb65/wiki/gate1/rebuild).
- [Closeout and written owner declaration](https://github.com/qaynel/Rig/pull/167#issuecomment-6546632313).
- [Unchanged candidate contract](https://github.com/qaynel/Rig/tree/7515f3c567d833c0b99cbdef000d6534b44d0f96/wiki/gate1/rebuild).
- [Proposed Wave 1 implementation](https://github.com/qaynel/Rig/pull/189)
  targeting the [rebuild parent](https://github.com/qaynel/Rig/pull/163).

The two contract-manifest fingerprints both equal
`85f185fe02a308e729e62ea01aa5aa8c30de96e9408d5a65acf98b66ba74c9b3`.
Local branch tips and all reachable history were inspected; the original
design and scope paths have no committed history. The preserved contract is
available without the archived workspaces:

```sh
git show 8720def289748fc2d7493bfbcf8912761b3edb65:wiki/gate1/rebuild/requirements.md
git show 8720def289748fc2d7493bfbcf8912761b3edb65:wiki/gate1/rebuild/acceptance.md
git show 8720def289748fc2d7493bfbcf8912761b3edb65:wiki/gate1/rebuild/test-manifest.json
```

## Order after stabilization

1. Finish the [engineering-standard milestone](README.md): current working
   practice, fresh failures diagnosed, bounded repairs and tested controls.
2. Integrate its green reviewed candidate into QA with ordinary CI.
3. Forward-merge QA into the existing rebuild parent, then forward-merge that
   parent into Wave 1. Preserve history and local/untracked records.
4. Reproduce and repair Wave 1 failures on the integrated candidate. The
   preserved contract still applies; no new snapshot or missing capability is
   automatically considered complete.
5. Merge Wave 1 → rebuild parent → QA only when the applicable checks and
   independent review pass. Reconcile the separate contribution-standards
   branch against the same rule before its own QA integration.
6. Certify the exact QA release candidate, perform owner-controlled production
   authorisation/merge/publication, then verify actual published bytes.
7. Retire integrated branches only after residual commits/diffs and local or
   ignored material are checked. Squash ancestry alone is insufficient.

Open proof gap: the candidate retains the 89-task manifest and its 71/18 split,
alongside 30 separate vague-intent tasks. Actual execution/integration evidence
for those suites is still required; neither task count proves it ran. There is
no demonstrated replacement amendment to request. Historical January launch
dates are not renewed commitments. Paid benchmark runs are outside current
authorisation.
