# Checklist: pre-merge (every PR)

- [ ] Branch is a work branch cut from the updated feature branch (or the integration branch for a
      stand-alone change); name describes the change; no tool/agent names.
- [ ] One behaviour-and-test commit, green on its own; message `<type>(<scope>): <summary>`.
- [ ] Only named paths staged; no local-only files; no `-f`, no `--no-verify`.
- [ ] Fast check and full suite ran this session; result lines in the PR body.
- [ ] Verify-matrix rows for every touched path ran.
- [ ] Diff re-read: no scope creep, no weakened guardrail, no stale docs.
- [ ] `verifier` (and domain reviewers where required) dispatched; findings fixed or accepted with reason.
- [ ] PR body has What / Why / Evidence / Not verified.
- [ ] `gh pr checks` reviewed: passing, or "no checks" explained (and CI confirmed able to run).
- [ ] Merge note posted **before** merging: goal, evidence, automated checks, risk and rollback,
      follow-ups.
- [ ] Merge with `--merge --delete-branch`; never squash or rebase.
- [ ] Base is not `main` or a release branch (those are the user's to merge).
- [ ] After switching back, local kit links still present.
