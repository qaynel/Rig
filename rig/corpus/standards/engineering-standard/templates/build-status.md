# <Feature> build status

Full scope from <design doc link>. Built and proven locally, layer by layer.

**A line is ticked only when it runs end to end on the local stack and has a test or a recorded live
check.** Partially done lines are `[~]` and name what remains. Built-but-not-live-tested work says so in
brackets.

Budget / limits in force: <e.g. live USD 100, testing USD 100, USD 1.50 per question>.

## 1. <Layer>
- [x] <capability> (proven: <test name or live check, with the observable result>)
- [~] <capability>: <done part>. Not done: <remaining part>
- [ ] <capability>
- [x] <capability> [not yet live-tested]

## 2. <Layer>
- …

## Hardening (before <environment>)
- [x] Independent security review: <N high, N medium> fixed and attack-tested — <list>
- [x] Cost: <optimisation>; <suite> USD <before> → USD <after> with no loss of passes
- [x] Multi-instance: <heartbeats / ownership / stream from any instance> (proven: <…>)
- [x] Deploy: <architecture doc, deploy doc, idempotent SQL tested on a fresh DB>
