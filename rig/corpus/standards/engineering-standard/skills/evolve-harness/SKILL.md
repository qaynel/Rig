---
name: evolve-harness
description: Use at the end of every session that changed the repo (the Stop hook will ask), when SessionStart prints HARNESS DRIFT, or when you hit a surprise another agent would also hit. Updates CLAUDE.md, skills, agents and learnings so the harness keeps pace with the product. The answer may be "no change needed".
---

# Evolve the harness

The harness is the local-only agent kit: `CLAUDE.md`, `rules/`, `.claude/agents`, `.claude/skills`,
`.claude/hooks`, `.claude/learnings.md` and `docs/status.md`. In every workspace these are symlinks into
`{profile.kit.path}`, its own local git repo (never pushed), so an edit is live everywhere and revertible.

Its job is to let a lower-effort model do the work as well as a stronger one: exact paths, exact commands,
known traps, ready-made recipes, all kept true as the code changes.

## Loop (do every step; each has a checkable result)

1. **Drift.** Run `{profile.kit.drift_check}` (without `--strict` first). Fix every finding: update the
   path, the line number or the `make` target, or delete the stale claim. Result: no drift.
2. **Coverage.** For what this session changed (`git diff --stat origin/<base>...HEAD` plus uncommitted
   work), make sure:
   - each new directory or module has a Layout or Task-router line in `CLAUDE.md`;
   - each new env var appears in the relevant recipe and the configuration reference;
   - each new `make` target or script is in *Commands* and the `verify` matrix;
   - each new invariant test is in the `guardrail-reviewer` table;
   - each new registration point is in the profile and the orientation file.
3. **Lessons.** For every surprise that cost you a retry (a command that failed for a non-obvious reason, a
   wrong assumption, a misleading doc), append one line to `.claude/learnings.md`:
   `- YYYY-MM-DD · <symptom> → <cause> → <fix> (evidence: path:line or command)`.
4. **Graduate.** If a lesson appears twice in `learnings.md`, or would have saved more than 10 minutes,
   move it into the skill or the `CLAUDE.md` *Gotchas* list where an agent will meet it at the right
   moment, and delete it from learnings.
5. **Recipes.** If you did a kind of task that has no recipe in `task-recipes`, add one: at most 15 lines,
   exact files in edit order, the test to write first, the commands to run. If you followed a recipe and it
   was wrong, fix the recipe.
6. **Prune.** Delete anything now false or duplicated. Keep `CLAUDE.md` under about 250 lines. Every claim
   cites a `path` or a command.
7. **Check the kit.** Both must pass:
   ```bash
   {profile.kit.drift_check}
   {profile.kit.tests}
   ```
8. **Review.** If you added or changed a skill, agent, hook or rule (not just a path fix or a learnings
   line), dispatch `harness-curator` and address what it finds.
9. **Commit the kit, only your own files.** Other workspaces may be editing it at the same time:
   ```bash
   git -C {profile.kit.path} add <the files you changed>
   git -C {profile.kit.path} commit -m "evolve: <what changed> (from <branch>)"
   ```
10. **Mark it done**, e.g. `python3 .claude/hooks/harness_check.py --mark-evolved`.

## Never

- Weaken a guardrail, a hook or a reviewer checklist to get past a block. Fix the cause instead. If a rule
  is genuinely wrong, ask the user.
- Write a claim you haven't verified in this session ("should", "probably").
- Copy product facts that the code or `docs/` already state. Link to them instead.
- Commit the kit's contents into the product repo. They are gitignored by design.

## Also feed the standard

If a lesson is not specific to this repo (it would bite any project), propose adding it to the Engineering
Standard's `catalog/pitfalls-from-production.md` and, if it recurs across projects, to the relevant
numbered document.
