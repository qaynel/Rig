# Checklist: new metric or data collector

Use before and during work that adds a number to the product or a new source of data (`08`, `09 §3`).

## Before building
- [ ] Assessed (`03`): is there a source with the coverage needed? Is there a smaller version?
- [ ] Metric contract written (`templates/metric-contract.md`): source, metric, units, period, aggregation,
      freshness, coverage, filters, owner.
- [ ] For derived metrics: numerator, denominator, matched windows, mapping coverage, exclusions.
- [ ] Product/entity mapping defined: identifier → entity, validity period, shared and unmapped treatment.
- [ ] Access needed is read-only; no new write permission; IAM change reviewed by `guardrail-reviewer`.

## Collector
- [ ] Runs on a schedule with a bounded range; pagination and retries; throttling handled.
- [ ] Records each attempt (id, mode, status, start/finish, range, API calls, rows, warnings, errors).
- [ ] Only one running pull at a time; stale runs time out and are marked failed.
- [ ] Validates against an independent total before writing.
- [ ] Replaces the range in one transaction; readers see the previous snapshot until commit.
- [ ] On failure the previous snapshot stays intact; failure recorded.
- [ ] Optional sub-sources fail softly as recorded warnings.
- [ ] History boundary handled and recorded.
- [ ] Rows record the producing pull; amounts stored unrounded.
- [ ] A local mock of the source exists for offline end-to-end runs; its endpoint override is loopback-only
      and refused in production.

## Serving
- [ ] Missing source → "not connected"; unavailable period → absent, not zero.
- [ ] Unknown/unmapped bucket retained, labelled, share shown.
- [ ] Reconciliation gate wired; tolerance stated; partial views labelled with coverage.
- [ ] Estimates shown separately from actuals.
- [ ] Freshness (`asOf` of last successful pull) shown.
- [ ] Filters that do not apply are stated.

## Tests
- [ ] Computation on a known ledger.
- [ ] Reconciliation across every filter combination, including unknown/absent values.
- [ ] Missing/empty data; partial collection; retries; validation mismatch leaves old snapshot.
- [ ] Contract/parity tests across fixture and real readers.
- [ ] Real-engine DB tests (not skipped).
- [ ] Bounded load test defined and run locally if high-volume (`10 §7`).

## Docs and review
- [ ] Data-model, configuration and product docs updated; metric contract committed with the code.
- [ ] `data-reviewer` dispatched; findings addressed.
