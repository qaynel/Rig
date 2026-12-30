# Metric contract: <metric name>

> Required before the metric ships (`08 §1`). Update in the same PR as any change to its computation.

| Field | Value |
|---|---|
| **Name (UI label)** | <e.g. Monthly AWS spend> |
| **Internal id** | <e.g. `summary.total_usd`> |
| **Owner** | <role who answers questions about it> |
| **Source** | <system, API/table, exact call: e.g. Cost Explorer `GetCostAndUsage` → `ce_cost_fact`> |
| **Metric / measure** | <exact measure: e.g. `NetUnblendedCost` — not Unblended, not Amortized> |
| **Units and precision** | <e.g. USD; stored NUMERIC(20,10); displayed to cents> |
| **Period** | <e.g. calendar month, half-open `[start, next_start)`, UTC> |
| **Aggregation rule** | <sum / average / latest / weighted — over what> |
| **Freshness** | <collection schedule; how age is shown (`asOf` of last successful pull)> |
| **Coverage** | <what share of the universe it covers; how coverage is shown> |
| **Filter dimensions** | <which filters apply; which do not and how that is stated> |
| **Unknown / unmapped handling** | <bucket name; how its share is shown> |
| **Missing data behaviour** | <"Not connected" / "No data for this period" — never 0> |
| **Reconciliation** | <what it must sum to; tolerance; where the gate lives> |
| **Partial?** | <yes/no; if yes, coverage statement shown> |
| **Estimate?** | <yes/no; if yes, source and method; never added to actuals> |

## Derived metrics only

| Field | Value |
|---|---|
| **Numerator** | <metric id, with its own contract> |
| **Denominator** | <metric id, with its own contract> |
| **Time windows match?** | <how they are aligned> |
| **Mapping coverage** | <share of numerator attributable; how shown> |
| **Exclusions** | <what is excluded and why, e.g. "No Bid" lanes> |

## Product / entity mapping (if the metric is split by product or owner)

| Field | Value |
|---|---|
| **Source identifier** | <e.g. account id, tag key `Product`> |
| **Maps to** | <product / team / environment> |
| **Validity period** | <mappings change over time — from/to> |
| **Shared resources** | <how split, or kept as "Shared"> |
| **Unmapped** | <kept as "Unallocated", share shown> |

## Tests
- <test that proves the computation on a known ledger>
- <test that proves reconciliation across every filter combination>
- <test that proves missing data is not shown as zero>
- <contract/parity test across fixture and real readers>
