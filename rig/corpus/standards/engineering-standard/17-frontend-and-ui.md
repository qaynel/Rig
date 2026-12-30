# 17 · Frontend and UI

Rules for interfaces that put numbers in front of decision-makers and pricers. The UI's job is to be
honest about what the data says, what it doesn't, and how fresh it is.

---

## 1. Every data panel has explicit states

Each panel holds a typed state (e.g. `Panel<T>`) and renders one of:

| State | Shows |
|---|---|
| Loading | A skeleton or spinner; no stale numbers from another selection |
| Loaded | The data, its source, its period and its freshness |
| Empty | "No data for this period" (distinct from zero) |
| Partial | The data, labelled partial, with coverage ("Top 10: 83% of spend") |
| Error | A plain message and a reference id; a retry where sensible |
| Not connected | "Not connected" for a panel whose data source does not exist yet |

Use one shared component for messages (e.g. `PanelMessage`) and one for not-connected panels (e.g.
`NotConnectedPanel`). Test every state (`10 §10`).

## 2. Never invent numbers

- **A panel with no real source shows "Not connected", never sample, demo or invented numbers.** This
  applies in local development too; local and production show the same set of connected and unconnected
  panels (WinOps: baseline/savings/activity are served from stored data; forecast/budget/actions return 404
  and show "Not connected" in both).
- Missing is not zero (`08 §2`). Estimated periods are labelled estimated.
- Every figure shown is from the same basis as the rest of the product (`08 §3`).

## 3. Freshness and provenance

- Show when the data was last successfully refreshed (`asOf`).
- Default selections should be honest: if the default period is the in-progress month, label it estimated,
  and make the last complete period easy to pick for full-period comparisons.
- Filters that do not apply to a panel are stated on that panel ("Product filter not applied to usage
  types").

## 4. Design system

- Style through design tokens (CSS variables in `styles/tokens/*.css`), **no hard-coded colours**.
- Use the house components before native widgets (`04 §2`).
- New components follow an existing component/test pair as the pattern (`<Name>.tsx` + `<Name>.test.tsx`).
- Notifications use the app's notification component, not `window.confirm`/`alert`.
- Destructive actions use an explicit confirmation (e.g. typing the name for a permanent delete).

## 5. Responsive layout, measured

- Measure, don't eyeball. Check `document.documentElement.scrollWidth <= window.innerWidth` (no horizontal
  overflow) at a fixed set of CSS-pixel widths that includes every breakpoint edge, e.g. **320, 390, 681,
  760, 761 and 1280**.
- Test both sides of every media query. Real incident (WinOps): a header passed at 320/390/1280 but
  overflowed at 681–719 px because its wrap rules lived in the `max-width: 680px` block while the bar
  needed two rows until ~760 px.
- Use viewport screenshots plus measurements; full-page screenshots from automation tools can clip the
  right edge, and device-pixel ratios change apparent sizes.
- Required elements stay visible at the narrowest width (e.g. the product heading at 320 px).

## 6. Internationalisation

- Every user-visible string goes through the i18n layer, backend and frontend.
- **Add every new key to all supported locales** (Bid & Tender: en, es, zh-CN, zh-TW, zh-HK) in the same
  change.
- Use correct typography in human-facing text (true minus sign −, multiplication ×), allowed explicitly
  in the linter config.

## 7. Accessibility

- Semantic HTML first; labels on every input; buttons are buttons.
- Keyboard reachable; visible focus; logical order.
- Colour is never the only signal (pair with text or icon).
- Charts have text alternatives (the key figures in text, or a table view).
- Browser tests include automated accessibility checks.
- Accessibility is never cut for brevity (`04 §2.2`).

## 8. Robustness

- An error boundary catches render crashes; production never shows a white screen.
- Server state through one data library with explicit loading/error handling.
- Optimistic UI only where the server enforces conflicts (409 → refresh).
- Escape all data rendered into HTML, including chart tooltips (`12 §6.2`).

## 9. Verifying a UI change

1. Typecheck and unit tests.
2. Run the app locally against real local data (not invented numbers).
3. Check every panel state you touched.
4. Measure overflow at the breakpoint set.
5. Take viewport screenshots; save them where the report can embed them.
6. Report e2e tests that need credentials you lack as not verified.

Use `checklists/ui-change.md`.
