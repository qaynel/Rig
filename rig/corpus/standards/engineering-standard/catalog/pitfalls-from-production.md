# Pitfalls from production

Real failures from the two source codebases. Each entry: what happened, why, and the rule it produced.
Read the section for your area before you start; these are the traps agents fall into again.

Format: **Symptom** → **Cause** → **Rule** (where it lives in this standard).

---

## Data and numbers

1. **City names poisoned by "learning".** The normaliser learned "cities" from dirty uploads (company and
   facility names, street fragments) and wrote them into the reference city map; every later upload was
   normalised against bad data. → Learning without confidence or review. → Match or blank; fill-only;
   learned entries carry confidence and a changelog; HITL review; purge with dry-run first. (`08 §5`)
2. **Business rules fired on pass, not fail.** Operators were inverted in the rules engine. → Ambiguous
   operator semantics. → Document semantics explicitly ("violation when the condition is TRUE"; `gt 500`
   means the field must be ≤ 500) and test both sides. (`15 §5.3`)
3. **Cross-field rule silently skipped.** `column_gt`/`column_lt` only fire when both fields are non-null
   and numeric. → Null handling not obvious. → Document null behaviour of every operator; test with nulls.
4. **`sell_price` = 0 and margin NULL.** The fallback chain `COALESCE(quote, awarded, all_in, base_cost)`
   produced 0 when all four were NULL. → Fallback meaning not considered. → Know what each `COALESCE`
   fallback means for downstream values. (`06 §8`)
5. **Sentinel cost of 999999.** Deficit-rating used 999999 for unavailable tiers; with all tiers NULL,
   `base_cost` became 999999. → Sentinel leaked into a real column. → Document sentinels as known edge
   cases; never show them unlabelled. (`08 §4.4`)
6. **Multi-currency base columns wrong.** When an FX rate was NULL, base-currency columns were wrong.
   → Missing input not surfaced. → Missing is not zero; flag incomplete conversions.
7. **Enrichment skipped.** Rate-card enrichment ran only when `base_cost IS NULL`; lanes with an existing
   value were silently not enriched. → Hidden precondition. → Document stage preconditions in the
   pipeline description.
8. **Formula overwrote enriched value.** A formula running after enrichment clobbered a just-set value.
   → Order of derived steps. → Keep derived steps in dependency order; check for overwrite. (`06 §8`)
9. **SQL parameter collided with alias.** CTE alias `rn` collided with parameter `:rn`. → Name clash.
   → Parameter names never collide with column/CTE aliases (`rnk`). (`06 §8`)
10. **Route arcs always "Open".** A map's dominant bid status was hard-coded to "Open". → Placeholder left
    in. → Placeholders are `shortcut:` comments with an upgrade condition, or not merged. (`04 §2.3`)
11. **Numbers disagree between surfaces.** Different metrics and periods (net vs unblended, rolling vs
    calendar) on different surfaces. → No single basis. → One basis; name differences; reconcile. (`08 §3`)

## Database and ORM

12. **asyncpg encode error on submit.** A migration changed a column to `VARCHAR`; the ORM still said
    `Integer`. → ORM/DB drift. → ORM types match DB exactly; update both in one change. (`09 §1.3`)
13. **Excel dates arrived as integers; postal codes as floats.** 46204 instead of a date; 7094.0 instead of
    "7094". → No boundary coercion for those types. → Coerce by declared column type at the boundary;
    test each type. (`08 §4.2`)
14. **"240 changes" on a single edit.** The add-in marked every cell dirty on pull. → Client
    over-reporting. → The audit ledger records only actual value changes. (`08 §6.3`)
15. **Re-upload inserted duplicates.** Composite-key hash didn't match, so the loader inserted instead of
    updating. → Matching key sensitivity. → Know and test the matching key's behaviour. (`08 §4.4`)
16. **JSONB field unusable in formulas.** Fields stored in the JSONB bag can't be referenced by set-based
    formulas or rules. → Storage choice. → Promote to a real column first (migration + ORM + catalogue).
    (`09 §1.4`)
17. **Removed table still used by a test that skipped.** Fast check and full suite were green; a DB-marked
    test still used the table because it skipped without a DSN. → Skipped ≠ passed. → Run DB tests for
    real when touching schema. (`09 §6.3`)

## Architecture and registration

18. **Background task never ran, no error.** A new task file was not in the task app's include list.
    → Missing registration. → List registration points; add tests that every task module is included.
    (`06 §3`)
19. **Road edits audited against the air table.** A three-way ternary fell through to `air_lanes`.
    → Silent variant fallback. → Exhaustive dispatch; variant checklist. (`06 §6`)
20. **Bug fixed in one ingestion path, still present in the other.** Award files use the packet-upload
    path. → Two code paths. → Fix and test both. (`08 §4.5`)
21. **Docs described 24 migrations and 16 modules; code had 133 and ~45.** → Docs lag. → Code wins; the
    orientation file warns which docs are stale. (`00 §1`)

## Testing and verification

22. **Fast check took 3 minutes and flagged files that would never be committed.** Invariant tests walked
    the whole filesystem, including a 12 GB untracked directory. → Scanners not scoped to committable
    files. → Scan `git ls-files --cached --others --exclude-standard`. (`10 §3.2`)
23. **Suite collected reference apps' tests and errored.** → No `testpaths`. → Explicit test paths.
    (`10 §3.2`)
24. **Header overflowed at 681–719 px** despite passing at 320/390/1280. → Wrap rules in the wrong media
    query. → Measure at both sides of every breakpoint. (`17 §5`)
25. **Full-page screenshots clipped the right edge.** → Automation screenshot quirks and device-pixel
    ratios. → Judge layout with viewport screenshots and `innerWidth`/`scrollWidth`. (`17 §5`)
26. **E2E tests failed instantly for lack of a service-account secret.** → Credentials agents don't have.
    → Report e2e as not verified; do manual measurements. (`10 §10`)
27. **UI showed "Not connected" while pytest was green.** An old dev server process on the port kept
    serving old routes. → Running process not restarted. → Dev targets refuse a busy port; `curl` the
    changed route after restart. (`10 §11`)
28. **Env var set in one test changed another test's result.** → Shared process. → `monkeypatch` every
    env var a test depends on. (`10 §3.1`)

## CI and git

29. **Every CI run "failed" with zero jobs for 100 runs; PRs showed "no checks".** One workflow file was
    invalid YAML (flow mappings containing `${{ }}`). → Nobody distinguished "no checks" from "passing".
    → Verify CI ran jobs; explain "no checks" in the merge note. (`10 §9`)
30. **Local folders and kit symlinks vanished after a merge.** Moving a checkout across a commit that
    untracks paths deletes the working copies. → Git semantics. → Record a restore command; re-run the kit
    linker after branch switches. (`14 §5`)
31. **A global pre-commit hook blocked commits in the kit repo.** It expected a script the kit didn't have.
    → Global hook configuration. → Set `core.hooksPath` locally per repo as needed.
32. **Line numbers in a generated code snapshot drifted.** Another session was editing the shared working
    tree. → Reading from the working tree. → Extract with `git show <sha>:<path>`; keep long-running side
    projects outside the repo. (`01 §2.5`)

## Agent guardrails

33. **Git-flow guard kept being bypassed** (abbreviated options, env/config injection, aliases, refspecs).
    → Denylist parser. → Deny by default for config; allowlist `-c` keys; block config env assignments;
    hooks remain best-effort; branch protection is the boundary. (`12 §1.3`)
34. **Cloud read-only guard bypassable** by unusual wrappers or quoting; `aws configure set` initially
    allowed. → Text parsing limits. → Document hooks as best-effort; IAM is the boundary; block known
    write-capable "read" commands. (`12 §1.3`)
35. **Harness recipe named a deleted file and an old env var**, stopping verification. → Harness drift.
    → Drift check at session start; fix recipes in the same session. (`18 §5`)

## AI features

36. **Thinking-block mismatch after a deploy** broke resumed conversations. → Model/state version change.
    → Recover by dropping the incompatible block; pin framework versions; upgrades through evals.
    (`13 §10`)
37. **Cost too high for the eval suite.** → No caching or routing. → Shared prompt cache, per-question model
    choice, trimmed tool results, parallel reads: USD 5.35 → USD 3.03 with no loss of passes. (`13 §3.4`)
38. **Independent security review found 5 high and 5 medium issues** before pre-production (untyped action
    paths, tooltip XSS, sandbox link reads, leftover processes, default service secret, upload limits,
    missing role gates, proposal visibility, forged outcomes, path traversal, unsafe download headers).
    → AI features widen the attack surface. → Mandatory independent review, attack-test each fix.
    (`11 §4`)
