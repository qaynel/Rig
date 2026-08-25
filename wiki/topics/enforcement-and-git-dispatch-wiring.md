# Enforcement and Git-Dispatch Wiring

## What it is

The two production seams that make Rig's policy layer act rather than merely
describe: `rig/lib/enforcement.js`, reached by the `rig policy grant-approval`
CLI, and `rig/lib/git-dispatch.js`, reached by `rig validate-commit`. Enforcement
issues an exact, one-time approval for an otherwise-denied action; git-dispatch
scans staged harness files (`AGENTS.md`, `CLAUDE.md`, `.claude/`, …) for
secret-shaped values and suspicious directives before a commit. Both are wired
into the advanced CLI (`rig/lib/cli-advanced.js`) and the Hermes plugin surface.

The *concepts* these seams enforce live in their own hubs — this page is about the
wiring, not a second copy of them. See [the action evaluator](action-evaluator.md)
for how an action is judged and [one-use approvals](one-use-approvals.md) for the
digest-bound, single-use grant. Where each file sits is on the
[architecture map](../architecture.md).

## Why it is this way

Both modules were designed in Gate 2 but shipped with no caller — the enforcement
logic existed and nothing reached it. RIG-108 wired them to real CLI entry points
and the plugin so the policy layer is exercised end to end rather than proven only
by direct-`require` tests. A grant is bound to a full action digest and consumed
atomically so it cannot be reused, and it is stored clone-locally so it never
persists across repositories or sessions. Git-dispatch fails closed: if git itself
errors it must not silently open the gate.

## What binds it

The one-use, digest-bound, clone-local approval contract and the git-dispatch
pre-commit gate are fixed by the signed oracle and the Gate 2 action-evaluator
design; the binding decisions are catalogued in the [decision index](../index/decisions.md).
The action digest binds command, arguments, working directory, and file digests;
changing any one of them is a mismatch and stays denied.

## What was rejected

Persistent or cross-repo/cross-session approvals, a grant that survives more than
one dispatch, and a git-dispatch that treats a git failure as "nothing to check"
were all rejected. The zero-caller state — logic present, unreachable from any
shipping path — was the defect RIG-108 closed.

## Authorities and sources

- Verification and evaluator design: [Gate 2 §8.6 action evaluator → runtime](../gate2/technical-spec.md)
- Production seams: `rig/lib/enforcement.js`, `rig/lib/git-dispatch.js`, `rig/lib/cli-advanced.js` — mapped on the [architecture map](../architecture.md)
- Wiring rulings: [grilling — process doctrine and one lock](../reasoning/2026-08-24-process-doctrine-and-one-lock.md)
- Current standing: [status](../status.md)

## What is still open

The seams are callable, but not yet invoked automatically from the
approval-request flow when an agent hits a denied action inside a session. That
last hop (Gate 2 §8.6 action evaluator → runtime) remains a future feature.
