# Checklist: schema change

## Migration (`09 §1`)
- [ ] Next sequential number; single parent; no branches.
- [ ] Additive and idempotent (`IF NOT EXISTS`), or a separately reviewed destructive change with an
      expand → migrate → contract plan and rollback note.
- [ ] If generated: generator changed and output regenerated; docstring says how.
- [ ] Soft-migration SQL (if the service self-migrates) tested on a fresh DB with auto-migrate off and on.

## Code
- [ ] ORM column types match the DB **exactly** (type, length, precision, nullability).
- [ ] Every writer of a changed column found (`grep`) and updated.
- [ ] Boundary coercion added for new column types (dates from serial numbers, numeric strings).
- [ ] Field catalogue / storage-location metadata updated.
- [ ] JSONB fields that formulas or rules must reference promoted to real columns.
- [ ] Variants: column added to every variant table that needs it (`checklists/variant-awareness.md`).

## Data
- [ ] Seeds idempotent; no `DELETE + INSERT` on user-modifiable data.
- [ ] Backfill/purge scripts have `--dry-run`; runbook written; data owner review step; human executor.

## Tests
- [ ] Applied on a fresh DB and on a DB at the previous head.
- [ ] Real-engine DB tests ran and were **not skipped**.
- [ ] Integration tests that write data run only on disposable copies.

## Docs
- [ ] Data-model reference, architecture tables and runbook updated.
- [ ] Restart instructions noted if the ORM must reload.
