# AI development standards

Take an item from intent to delivery with observable evidence. Completion means
the fix has a passing proving test, docs match behavior, trackers reflect the
actual delivered state, and an independent reviewer checked the candidate.

## Working practice — effective immediately

Every new change, including repairs, follows these rules:

1. Declare the scope before editing: affected callers, indirect references,
   configuration, registration points, variants, tests and documentation.
   Keep unrelated features out of a repair.
2. Use meaningful tests for promised behavior and failure cases. Reproduce a
   defect on its exact baseline before selecting a repair; historical failure
   counts are not a fresh diagnosis. Fix the shared cause in a bounded change.
3. Retain evidence from commands actually run: candidate identity, environment,
   command, outcome and output. Distinguish source inspection, local execution
   and live evidence. Name skipped, failing, unavailable and unrun checks.
4. Update affected documentation in the same change. Restore authoritative
   design records before dependent work; a partial summary is not authority.
5. Obtain independent review where required, using the existing review process.
   A self-review is not independent; do not claim an unperformed review.
6. Never disable checks or weaken assertions to pass a gate. Preserve signed
   acceptance artifacts; an incorrect frozen assertion needs the existing
   owner-applied amendment and signature procedure.
7. Never present partial verification as completion. Report existing failures
   honestly. A trustworthy green integration point covers existing promises,
   safety, installation and release checks; unrelated planned capabilities may
   remain in the backlog.

For each adopted requirement, record applicability (applicable, adapted or
inapplicable, with a reason), existing rule and runnable check, the specific
missing task, and an observable acceptance test. Reuse existing controls;
add missing checks with the relevant repair or feature rather than creating
parallel routing, review, approval or evidence systems.

These are working rules now. Automated enforcement applies only to checks
that are installed, tested and actually run. Instruction presence, a hook for
another tool, or a proposed control does not establish enforcement.

The complete supplied reference is in `engineering-standard/README.md` beside
this file. Classify its requirements against the actual project before
applying them. Reuse the repository's existing routing, review, approval and
evidence controls. Reference templates and reviewer definitions are not a
second active workflow; their presence does not install hooks or authorise
cloud writes, releases, schema changes or new product infrastructure.

## Enforced when the check ships

- **A proving test actually runs and passes.** Use the shipped
  `verifyTestEvidence(target, {file, title})` checker in
  `.rig/runtime/rig/lib/ai-sdlc.js`. It launches Node's test runner against the
  current repository bytes and resolves a successful, executed exact test.
  Comments, skipped tests, todo tests, missing titles and failing tests cannot
  pass. The optional repository gate is `node scripts/check-test-evidence.js`.
  An enforced installation needs the runtime checker and a check invocation in
  its existing CI or test command. Otherwise offer this rule as guidance.

The reference guard that finds a title substring is **reference hygiene** only;
it does not prove execution. A manual evidence reason does not satisfy the
proving-test standard. A receipt from an older tree is not current evidence.

## Guidance until the repository's checks enforce it

1. Grill intent into externally observable examples and acceptance criteria.
2. Write the smallest technical design that meets them.
3. Make the acceptance tests fail for the missing behavior. Have the human sign
   the oracle and freeze it; agents never change signed tests.
4. Build test first with the smallest correct diff and reuse existing machinery.
5. Update docs and candidate tracker declarations in the same change, then
   freeze the candidate and run the full repository gate against its final bytes.
6. Have an independent reviewer assess that exact candidate. Any fix requires
   fresh tests and review evidence, per `change-management.md`.
7. Deliver through required checks and promotion, publish and verify the release,
   then close trackers. Mark actual delivery only after it happened; candidate
   readiness is a separate state.

Rig's own frozen-oracle check, coherence gate and tracker checks may enforce
these additional rules here. Offer them elsewhere as enforced only when their
checks and required infrastructure also ship and run. Graft this document into
existing contributing or agent instructions inside a managed section, preserving
all unmanaged repository text.
