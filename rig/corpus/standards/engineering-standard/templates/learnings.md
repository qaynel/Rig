# Harness learnings (append-only inbox; evolve-harness graduates or prunes)

Format: `- YYYY-MM-DD · symptom → cause → fix (evidence)`.

- **symptom**: what you saw (the error, the wrong output, the wasted time).
- **cause**: why it happened, verified.
- **fix**: what to do next time, as an instruction.
- **evidence**: a `path:line`, a command, or a PR.

When a lesson recurs, or would have saved more than 10 minutes, move it into the skill or the orientation
file's *Gotchas* where an agent will meet it at the right moment, and delete it here (or mark it
"Graduated to <where>" until the next prune).

## Examples (real, from WinOps)

- 2026-12-14 · `make check` red and taking 3 min on a clean branch → two invariant tests walked the filesystem, including a 12 GB untracked reference directory → scanners read only `git ls-files --cached --others --exclude-standard`. Graduated to Gotchas.
- 2026-12-14 · `make test` collected reference apps' tests and errored → no pytest `testpaths` → set `testpaths = ["tests"]`. Graduated.
- 2026-12-15 · Header change passed at 320/390/1280 px but the verifier found overflow at 681–719 px → wrap rules sat in the `max-width: 680px` block while the bar needs two rows until ~760 px → measure `scrollWidth` at 320, 390, 681, 760, 761, 1280.
- 2026-12-25 · Every CI run ended "failure" with 0 jobs for 100 runs → one workflow file was invalid YAML → do not treat "no checks reported" as passing; verify CI ran jobs (evidence: `gh run list --limit 100`).
- 2026-12-25 · Removed a table; fast check and full suite green, but a `pg`-marked test still used it → DB tests skip without a DSN → when touching schema, run DB tests on a throwaway Postgres.

---

<!-- Append new lessons below this line. -->
