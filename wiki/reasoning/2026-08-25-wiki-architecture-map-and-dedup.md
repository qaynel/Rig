---
date: 2026-08-25
source: agent
topics: what-rig-is, agent-working-conventions
decisions:
---

Design approved by the intent owner in chat ("looks good") before any file was
written. Recorded here because it changes what's true in the wiki (a new
front-door page and a normalization pass across the hubs), and the convention is
to file the thinking before touching the synthesis.

## The problem

An agent — or the owner — exploring this project at an architecture/structural
level wants to navigate the *code* through *text*, because reading the map is
faster and cheaper in tokens than reading the code. The wiki is deliberately
concept-first: 27 topic hubs about what Rig is and why. What it lacks is a
**code-structure map** — a page that says "this behavior lives in these
files/dirs" so you can find code without grepping. That layer exists today only
as prose in `CLAUDE.md`, disconnected from the hubs.

Second problem: duplication. Facts are restated across hubs, specs, tickets, and
status instead of linked. The wiki's own rule (topics never restate frozen text,
they cite it; sources win) is stated in `2026-08-19-wiki-design.md` but not
enforced, so drift has crept in.

## The decision (owner-approved, sequenced C: map first, then de-dup)

### Phase 1 — `wiki/architecture.md` (the code map)

A new **top-level front-door page**, joining `status.md` and `glossary.md` in the
entry tier (not one of the "four kinds" — those describe body pages). Its single
job is **where does behavior live**; every **why** defers to an existing hub by
link, so it duplicates no reasoning.

Granularity is pitched by density (owner-approved):

- **Directory-level** for the whole tree — one line each: purpose + link to the
  hub that explains why.
- **File-level for the two dense clusters** where "which file does X" is the real
  navigation pain: `rig/lib/*.js` (32 modules, grouped by concern) and
  `scripts/*.js` (CI-gate checks + owner-ceremony scripts), one line each →
  concept hub.
- **Tests summarized by area** (release-byte / oracle / bootstrap / host), not 64
  lines → `testing-strategy`.

Wired into `Home.md`'s front-door line and named as the structural entry point.

### Phase 2 — de-dup + format normalization

The standard already exists implicitly in `2026-08-19-wiki-design.md`: hubs = six
fixed parts (what it is → why → what binds it → what was rejected → authoritative
text → what's open); **hubs never restate frozen text, they link to it; sources
win.** Make that standard explicit (a short note), then apply it: normalize hubs
that drifted from the shape, and replace facts copied out of `gate1/`, `gate2/`,
or `sources/` with links. Specs/tickets that re-narrate hub or reasoning content
get links instead of prose.

Known defect to fix in this pass: `topics/enforcement-and-git-dispatch-wiring.md`
exists but is not linked from `Home.md`'s topic list (Home lists 27; there are 28
hub files).

`status.md` is treated as an append-only chronological log (like `timeline.md`):
its historical dated entries are left untouched; only the current top summary is
de-duplicated. Compressing the log would destroy the resumability the dated
entries exist to provide.

## Why this shape and not others

- **A new page-kind was rejected.** A code-map is a flat lookup, which the wiki
  already has a kind for (Index, e.g. `path-map.md`). The owner chose a top-level
  front-door page over an index entry for discoverability; either way no *new*
  convention is invented — the front-door tier already holds non-"four-kinds"
  pages.
- **File-by-file over the whole repo was rejected** — it rots the day a module is
  added and defeats the purpose. Directory-level + two dense clusters keeps the
  map a navigational index, not a second copy of the code.
- **Compressing `status.md` was rejected** — the dated log is the resume record.
