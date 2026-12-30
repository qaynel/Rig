# Checklist: variant awareness

Use whenever you change shared code that serves more than one variant (transport mode, tenant type,
product line, data-source flavour, region). Shared code that does not recognise a variant often falls back
to a default branch silently (`06 §6`).

Variants in this repo: `{profile.variants}`.

## For every variant, confirm

| # | Layer | Question | Evidence |
|---|---|---|---|
| 1 | Table / repository routing | Does the code select the right table or repository for this variant? Is there a fallback that hides a miss? | |
| 2 | Derived values (formulas) | Does the recalculation file/list exist for this variant? Is single-item recalc routed by table name for it? | |
| 3 | Validation rules | Are variant-specific rules seeded? Do rules load filtered by variant and template? | |
| 4 | Template / configuration resolution | Do upload and download use the right template fields for this variant? | |
| 5 | Frontend | Do the grid, previews, dashboard and inspector handle this variant? Is it in the variant options and ordering? | |
| 6 | Generated packets / exports | Does generation route to the right table? Does the export formatter have a branch for it? | |
| 7 | Assignment / routing to teams | Do assignment templates exist for this variant? | |
| 8 | Scoring / intelligence | Does scoring use variant-appropriate units and thresholds? | |
| 9 | External clients (add-ins, integrations) | Does pull/submit work against this variant's table? Is type coercion complete for its columns? | |
| 10 | Audit ledger | Does the change-snapshot query include this variant's table? | |
| 11 | KPIs / analytics | Are dashboard queries variant-aware? | |
| 12 | Second code paths | Is every entry path for this variant's data fixed (e.g. both upload paths)? | |
| 13 | Locale strings | Are labels for this variant present in every locale? | |
| 14 | Tests | Is there at least one test per variant for the changed behaviour? | |

## Prefer exhaustive dispatch

- Python: `TABLE_BY_MODE[mode]` (raises `KeyError`) over `.get(mode, "air_lanes")`.
- TypeScript: `switch` with a `never` default.
- Add a test that iterates every variant and asserts the dispatch resolves.

## Known bugs this checklist would have caught (Bid & Tender)

- A revision-ledger query's three-way ternary fell through to `air_lanes` for road modes.
- A tier column was `Integer` in the ORM but `VARCHAR` in the DB after a migration; Excel add-in submits
  failed for that mode.
- Add-in type coercion lacked `Date` and `String` handlers (Excel serial dates, numeric postal codes).
- Business-rule operators were inverted in the engine (violation fired on pass instead of fail).
- A network map's route arcs never tracked bid status (hard-coded to "Open").
