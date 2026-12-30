# Checklist: UI change

## Build (`17`)
- [ ] Component + co-located test, following an existing pair.
- [ ] Typed panel state renders loading, loaded, empty, partial, error and not-connected as applicable.
- [ ] No invented or sample numbers; missing data is not zero; estimates labelled.
- [ ] Source, period and freshness visible; non-applying filters stated.
- [ ] Styles through design tokens only; no hard-coded colours.
- [ ] House components used before native widgets; notifications via the app component, not `confirm`.
- [ ] Every new string in every locale.
- [ ] Data escaped in HTML and chart tooltips.
- [ ] Accessible: labels, keyboard, focus, not colour-only, chart text alternative.

## Verify
- [ ] `typecheck` and unit tests pass (quote result lines).
- [ ] App run locally against real local data.
- [ ] Each touched panel state seen.
- [ ] No horizontal overflow (`scrollWidth <= innerWidth`) at 320, 390, 681, 760, 761, 1280 CSS px and at
      both sides of any media query you touched.
- [ ] Viewport screenshots saved for the report.
- [ ] Browser/e2e tests run, or reported not verified with the reason (e.g. credentials).
