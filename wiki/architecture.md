# Architecture — the code map

**Where behavior lives.** This page is a navigational index from the code to the
concept that explains it, so you can find the file that does a thing without
grepping the tree. It answers *where*; for *why* each part is shaped the way it
is, follow the link to its [topic hub](topics/). It restates none of that
reasoning — if this page and a hub disagree, the hub is right and this map is
stale.

Keep it current the lazy way: when you add or move a **directory**, or a module
in the two file-level clusters below (`rig/lib/`, `scripts/`), add or fix its one
line here. Everything else is deliberately summarized, not enumerated, so it does
not rot on every commit.

## Orientation

Rig is a markdown-only agent workflow that installs into an existing repository,
with an optional JS runtime. The repo has seven surfaces:

1. **The Tier 1 markdown product** — [`rig/tier-1/`](#tier-1-the-markdown-product):
   the router, phase-owner skills, and rules that land as instructions.
2. **The install + runtime engine** — [`rig/lib/`](#riglib-the-engine-32-modules),
   `rig/bootstrap.sh`, `rig/materialize.js`, `rig/catalog/`: the JS that reads a
   repo, plans, and lands files.
3. **The MCP runtime** — `rig-mcp/` and `rig/mcp-runtime/`: the server that serves
   Rig instructions to hosts over MCP.
4. **Host adapters + plugins** — `hooks/`, `plugin.yaml`, `pi-extension/`,
   `antigravity-plugin/`, and the native-discovery skill mirrors.
5. **CI-gate + ceremony scripts** — [`scripts/`](#scripts-ci-gate--ceremony): the
   `npm test` gate and the owner signing/review tooling.
6. **Tests** — `tests/`: the release-byte, oracle, bootstrap, and host suites.
7. **This wiki** — the project's first source of truth ([`Home`](Home.md)).

## The tree

| Path | What lives here | Why (hub) |
|---|---|---|
| `rig/tier-1/` | The markdown-only Tier 1 product: `routing.md`, `skills/`, `rules/`, `adapters/`. | [routing](../rig/tier-1/routing.md) · [the two gates](topics/the-two-gates.md) |
| `rig/lib/` | The install + runtime engine — 32 JS modules. See [table below](#riglib-the-engine-32-modules). | many |
| `rig/bootstrap.sh` | Installs from `manifest.json` via `payload.js`; `--hosts`/`--with-runtime` gate the payload. | [install manifest & removal](topics/install-manifest-removal.md) |
| `rig/manifest.json` | The install manifest `bootstrap.sh` expands. | [install manifest & removal](topics/install-manifest-removal.md) |
| `rig/materialize.js` | Thin advanced entrypoint; orchestration lives in `lib/cli-advanced.js`. | [delivery plan](topics/delivery-plan.md) |
| `rig/catalog/` | The service-catalogue payload: `baseline/`, `services/`, `skills/`, `plumbing/`. | [the catalogue](topics/the-catalogue.md) · [catalogue contract](topics/catalogue-contract.md) |
| `rig/catalog.json` | Catalogue metadata / leaf index. | [the catalogue](topics/the-catalogue.md) |
| `rig/bin/` | Installed CLI shims: `rig`, `grant-approval`, `validate-commit`. | [enforcement & git-dispatch](topics/enforcement-and-git-dispatch-wiring.md) |
| `rig/mcp-runtime/` | The MCP server bundled into an install (`index.js`, `instructions.js`). | [services & reports](topics/services-and-reports.md) |
| `rig-mcp/` | The standalone MCP runtime package the hosts register (`index.js`, `instructions.js`, `runtime-hooks/`, `test/`). | [host & CI coverage](topics/host-and-ci-coverage.md) |
| `scripts/` | CI-gate checks + owner ceremony tooling. See [table below](#scripts-ci-gate--ceremony). | [testing strategy](topics/testing-strategy.md) |
| `hooks/` | Host adapter hooks: activate, runtime, subagent, mode-tracker, statusline, Antigravity. | [host & CI coverage](topics/host-and-ci-coverage.md) · [onboarding](topics/onboarding-flow.md) |
| `skills/` | Vendored Rig source skills (`rig`, `rig-audit`, `rig-debt`, `rig-enforcement`, `rig-gain`, `rig-help`, `rig-review`). | [the catalogue](topics/the-catalogue.md) |
| `.claude/skills/`, `.agents/skills/` | Install targets for native Claude/Codex discovery; payloads stay identical to their sources. | [host & CI coverage](topics/host-and-ci-coverage.md) |
| `commands/` | Slash-command definitions (`.toml`): `rig`, `rig-review`, `rig-audit`, … | [services & reports](topics/services-and-reports.md) |
| `pi-extension/`, `antigravity-plugin/` | Host-specific extension/plugin packages. | [host & CI coverage](topics/host-and-ci-coverage.md) |
| `plugin.yaml`, `__init__.py` | The first-class Hermes plugin. | [host & CI coverage](topics/host-and-ci-coverage.md) |
| `install.sh` | POSIX-`sh` stub: download a named tag, run the extracted bootstrap. | [distribution & release](topics/distribution-and-release.md) |
| `tests/` | The Node suite. See [tests by area](#tests-by-area). | [testing strategy](topics/testing-strategy.md) |
| `benchmarks/` | The `.venv`/pandas benchmark imported by `npm test`. | [testing strategy](topics/testing-strategy.md) |
| `docs/` | Supplementary docs (`agent-portability.md`, `platform-native.md`, PR-review harness). | [host & CI coverage](topics/host-and-ci-coverage.md) |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README*.md` | Root instruction + pointer files; `AGENTS.md`'s body is mirrored to host copies under `check-rule-copies.js`. | [agent working conventions](topics/agent-working-conventions.md) |
| `wiki/` | This knowledge base. | [Home](Home.md) |

## `rig/lib/` — the engine (32 modules)

One line each, grouped by concern. The hub link is the *why*.

**Install & lifecycle** → [install manifest & removal](topics/install-manifest-removal.md), [sanitation & remediation](topics/sanitation-and-remediation.md)

| Module | Does |
|---|---|
| `apply.js` | Apply a plan under lock with compare-and-swap and an append-only, resumable manifest. |
| `lifecycle.js` | The `install-manifest.jsonl` authority: append records, resume an install, reverse-remove. |
| `payload.js` | Expand `manifest.json` into the files that land; host-filtered and runtime-gated. |
| `resolve.js` | Named-slice dependency resolver for catalogue selections. |
| `uninstall.js` | Reverse the manifest; leave user-owned malformed files untouched. |
| `guard.js` | Install the git-floor guard shim (the clean-tree write floor). |

**Catalogue & services** → [the catalogue](topics/the-catalogue.md), [catalogue contract](topics/catalogue-contract.md), [services & reports](topics/services-and-reports.md)

| Module | Does |
|---|---|
| `catalog.js` | Catalogue validation + loaders. |
| `config.js` | User config plus variant / catalogue-manifest validation. |
| `checks.js` | Service run bindings — the check each service runs. |
| `reports.js` | Service report writer. |
| `profile.js` | Repo profiling + the recommendation menu. |
| `inspect.js` | Bounded inspection of a tagged release archive. |
| `plan.js` | Typed, read-only plan creation. |
| `skills.js` | Read a skill's declared name from its `SKILL.md` frontmatter. |
| `lint-format.js` | The lint/format service; only the script *named* `verify` aggregates roles. |

**Policy, enforcement & approvals** → [policy model](topics/policy-model.md), [the action evaluator](topics/action-evaluator.md), [one-use approvals](topics/one-use-approvals.md), [enforcement & git-dispatch](topics/enforcement-and-git-dispatch-wiring.md), [drift & secret controls](topics/drift-and-secret-controls.md)

| Module | Does |
|---|---|
| `policy.js` | Load and re-validate the active policy file; an invalid file cannot activate. |
| `enforcement.js` | `evaluateAction` allow/deny, action digest, and one-use approval consumption. |
| `git-dispatch.js` | The pre-commit injection/secret gate (`runPreCommit`); fails closed if git itself failed. |
| `secret-history.js` | Scan vetted git history before a policy can activate. |

**Hosts & MCP** → [host & CI coverage](topics/host-and-ci-coverage.md), [user-global writes](topics/user-global-writes.md)

| Module | Does |
|---|---|
| `host-capabilities.js` | The host capability `REGISTRY` — the single source of truth for host shapes. |
| `mcp-hosts.js` | Single source of MCP disposition (`disposition`/`autoWrite`/`file`/`key`), feeding legacy + catalogue paths. |
| `renderers.js` | One merge writer for every JSON-shaped host. |
| `variants.js` | Per-host stdio / transport selection. |
| `ci-adapters.js` | The additive adapters for the six CI providers. |
| `credentials.js` | Credential + MCP-setup outputs and manual-MCP verification. |
| `global-writes.js` | The attributed, idempotent user-global MCP merge/remove writer. |
| `openclaw-mcp.js` | The opt-in OpenClaw global-MCP install/uninstall lifecycle. |

**Boundaries, release & orchestration** → [trust & failure boundaries](topics/trust-and-failure-boundaries.md), [review receipts](topics/review-receipts.md), [distribution & release](topics/distribution-and-release.md)

| Module | Does |
|---|---|
| `path-safety.js` | Realpath containment guard for every write/delete path. |
| `receipt.js` | Read/write the review receipt. |
| `release-evidence.js` | Implementation/catalogue digests and review/workflow receipt validation. |
| `cli-advanced.js` | Advanced subcommand orchestration; keeps `materialize.js` thin. |

## `scripts/` — CI-gate + ceremony

| Script | Does | Why (hub) |
|---|---|---|
| `check-rule-copies.js` | Enforce byte-equality of the mirrored rule/pointer copies. | [testing strategy](topics/testing-strategy.md) |
| `check-versions.js` | Version-consistency guard across the files that declare Rig's version. | [distribution & release](topics/distribution-and-release.md) |
| `check-advanced-spec.js` | The authored-service-gate check over the 115 catalogue leaves. | [authored-service gate](topics/authored-service-gate.md) |
| `approve-gate1.js` | The Gate 1 owner signing ceremony. | [Gate 1 signing](topics/gate1-signing.md) |
| `review-receipt.js` | The independent-review wrapper (AD-29): fresh reviewer, bound worktree. | [review receipts](topics/review-receipts.md) |
| `author-policy-catalogue.js` | Generate the Policy catalogue. | [authored-service gate](topics/authored-service-gate.md) |
| `build-review-doctrine.js` | Regenerate the review-ladder block inside `rig-review`'s `SKILL.md`. | [distribution & release](topics/distribution-and-release.md) |
| `build-openclaw-skills.js`, `publish-openclaw-skills.js` | Generate / publish the OpenClaw (ClawHub) skill package. | [distribution & release](topics/distribution-and-release.md) |
| `pr-context.sh`, `finalize-review.sh`, `verify-net-zero.sh` | Set up, tear down, and net-zero-verify the review harness. | [review receipts](topics/review-receipts.md) |

## Tests by area

`tests/` holds 60+ Node suites; the full gate runs them via `npm test` (see
[Checks in `CLAUDE.md`](../CLAUDE.md)). By area:

- **Release-byte** — `release-blockers.test.js`, distribution/archive installer runs → [distribution & release](topics/distribution-and-release.md).
- **Oracle** — `advanced-oracle.test.js` and the frozen acceptance cases → [the two gates](topics/the-two-gates.md), [acceptance cases](index/acceptance-cases.md).
- **Bootstrap / payload** — `rig-bootstrap.test.js`, `basic-payload-gating.test.js`, `basic-architecture.test.js` → [install manifest & removal](topics/install-manifest-removal.md).
- **Hosts / MCP** — `rig-mcp-adapters.test.js`, `basic-mcp-merge.test.js`, `hooks.test.js`, and the `rig-mcp/` + `pi-extension/` suites → [host & CI coverage](topics/host-and-ci-coverage.md).

For the testing philosophy behind these, see [testing strategy](topics/testing-strategy.md).
