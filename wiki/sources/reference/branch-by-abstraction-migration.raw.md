<!-- Captured verbatim 2026-08-25. Second outside analysis supplied by the
intent owner, answering the before-or-after-v5.0.0 sequencing question posed at
the end of reasoning/2026-08-25-semantic-model-assessment.md. Held as written,
per sources/ convention. Assessment — including the pre-v5 classification this
project actually ran against its release-blocking exception — is in
reasoning/2026-08-25-prev5-classification-and-migration-pattern.md. -->

Yes. With this constraint set, I would **not put the semantic-model collapse into v5.0.0**.

The established engineering answer to the *migration* problem is another pattern you have not yet named:

# **Branch by Abstraction / Parallel Change**

That changes my recommendation from “rewrite the spine before release” to:

[
\boxed{\text{Stop the bleeding in v5.0.0; migrate the spine incrementally in v5.1}}
]

There is one exception: if a known bypass causes **incorrect behaviour in a capability v5.0.0 claims to support**, fix that concrete behaviour or downgrade the claim before shipping. Do not use the existence of that bug as justification for pulling the entire semantic-model migration into the release.

## Why this is the established answer

Martin Fowler's **Branch by Abstraction** is specifically for making a large-scale architectural change gradually while keeping the system releasable throughout the migration. You insert an abstraction, migrate consumers behind it incrementally, then remove the old implementation. ([martinfowler.com][1])

The closely related **Parallel Change / Expand–Migrate–Contract** pattern says not to change an interface and all consumers simultaneously. Instead:

1. **Expand** — introduce the new interface without removing the old one.
2. **Migrate** — move consumers incrementally.
3. **Contract** — delete the old path once nothing uses it.

It is explicitly intended to lower risk and keep software releasable through every phase. ([martinfowler.com][2])

That is almost tailor-made for RIG-132.

---

# So I agree with your revised ordering

For **v5.0.0**:

```text
RIG-131
   ↓
semantic-authority ratchet
   ↓
bounded fixes to actual v5 blockers
   ↓
ship
```

Then for **v5.1**:

```text
RIG-132
   ↓
RIG-133
   ↓
RIG-125
   ↓
contract/remove old paths
```

with RIG-130 measuring review behaviour alongside the work and RIG-129 proceeding independently.

I would **not** put RIG-132 itself into the finishing v5 branch.

Google's release-engineering guidance independently supports the same risk argument: smaller, self-contained releases are easier to understand and roll back, while changes themselves are a significant source of production incidents. ([Google SRE][3])

---

# But I would slightly change what “RIG-132 in v5.1” means

Don't implement it as:

> Rewrite everything around the semantic model.

That recreates the big-bang problem one release later.

Implement it as **Expand → Migrate → Contract**.

### Phase 0 — v5.0.0: establish the ratchet

Land RIG-131 and exactly the cheap architectural prohibition you identified:

> **No new independent semantic interpretation of host/domain facts.**

Existing debt is grandfathered and counted.

New debt fails CI.

That freezes:

[
D_{v5.0}=D_0
]

instead of allowing:

[
D_{t+1}>D_t
]

You now know the problem cannot get worse while you ship.

---

# Phase 1 — introduce the narrow waist, without changing behaviour

This is the critical manoeuvre.

Suppose today you have:

```text
REGISTRY
   │
   ├────────────► mcp-hosts
   │                │
   │                ▼
   │             consumer A
   │
   └──────────────────────► materializeSelectedHosts
                             interprets REGISTRY itself
```

Introduce:

```text
REGISTRY
   │
   ▼
HostContract
   │
   ├────► old consumer A
   │
   └────► old consumer B
```

But initially:

> **HostContract reproduces today's established semantics.**

No feature work.

No new host format.

No clever redesign.

No giant DSL.

You're installing the seam.

This is almost textbook Branch by Abstraction: insert the abstraction first and leave behaviour stable. ([martinfowler.com][1])

---

# Phase 2 — migrate one interpretation at a time

For example:

```text
Migrate MCP disposition
        ↓
verify
        ↓
Migrate auto-write
        ↓
verify
        ↓
Migrate config path
        ↓
verify
        ↓
Migrate lifecycle semantics
```

At every commit:

```text
npm test → green
shipping path → green
releaseable → yes
```

Not:

```text
73 files changed
"semantic-model rewrite complete"
hope
```

This is exactly why Parallel Change exists. Even if you control all callers, migrating them incrementally prevents system-wide breakage from being introduced simultaneously. ([martinfowler.com][2])

---

# Phase 3 — make the semantic model authoritative for **meaning**

Your correction here is important enough that I would put it verbatim into the ticket design.

The invariant is **not**:

> All consumers read the same source.

Because you already had that.

The invariant is:

[
\boxed{\text{Consumers may consume semantic results, but may not independently interpret semantic inputs.}}
]

That's much stronger.

Bad:

```javascript
const host = REGISTRY[id];

if (host.mcp === ...)
   // my interpretation
```

Also bad:

```javascript
const host = REGISTRY[id];

deriveAutoWriteMyOwnWay(host);
```

Good:

```javascript
const semantics = HostContract.resolve(id);

semantics.mcp.disposition
semantics.mcp.autoWrite
semantics.mcp.configPath
```

The raw model owns data.

The semantic layer owns interpretation.

Consumers own neither.

---

# This gives you a cleaner definition of authority

I'd distinguish:

```text
AUTHORED FACT
      │
      ▼
SEMANTIC INTERPRETER
      │
      ▼
CANONICAL MEANING
      │
 ┌────┼────┐
 ▼    ▼    ▼
A     B    C
```

So there are really two distinct things:

### Canonical representation

> Where is the input knowledge authored?

### Semantic authority

> Who is allowed to decide what that knowledge means?

Your repo proved that SSOT only addresses the first.

RIG-132 needs to address both.

---

# Phase 4 — then RIG-133 becomes natural

Once everything flows through the waist, the signed object should define things like:

[
\forall h\in H:
\quad
\operatorname{materialize}(h)
\text{ conforms to }
\operatorname{HostContract}(h)
]

rather than:

```text
AT-1 claude
AT-2 cursor
AT-3 openclaw
...
```

The registry/model supplies (H).

The owner controls the property.

The generator supplies the enumeration.

This means coverage expands because:

[
|H|\uparrow
]

without changing:

[
\text{DefinitionOfCorrectness}
]

That is precisely what you want.

---

# Phase 5 — RIG-125 becomes **conformance**, not reachability

I agree completely with the correction here.

This:

[
\boxed{\text{Every module has a production caller}}
]

is too weak.

A broken module can very happily be reachable.

The stronger property is:

[
\boxed{
\text{Every host-specific production decision passes through HostContract}
}
]

That's an architectural constraint.

It catches:

```text
new host
new command
new renderer
new materializer
```

without needing somebody to predict all future combinations.

That is genuinely a class-closing property rather than another example test.

---

# And your build-time constraint actually makes this easier

The semantic machinery does **not** need to become part of Rig's installed footprint.

I would make this explicit:

```text
SOURCE REPOSITORY

semantic model
     │
semantic interpreter
     │
generators
     │
     ▼
generated markdown/config/assets
     │
     │ package/build
     ▼

TARGET REPOSITORY

only generated/static artefacts
and existing required Rig behaviour
```

In other words:

[
\boxed{\text{semantic architecture is an authoring/build concern}}
]

not:

[
\boxed{\text{new target-side runtime}}
]

That should be an acceptance criterion for RIG-132 itself.

---

# Why I would ship v5 first

You now have two different risk classes.

### Current architectural debt

Known.

Finite.

Countable.

Can be frozen with a ratchet.

### Semantic-spine migration

Cross-cutting.

Changes the interpretation boundary.

Changes many callers.

Changes the testing model.

Changes what gets signed.

That second category has a much larger blast radius.

Bundling it into a release-finishing branch makes v5 simultaneously:

```text
feature/release changes
+
bug fixes
+
architectural migration
+
acceptance-system migration
```

That's exactly the kind of large batch release engineering literature tries to avoid. Google recommends small, self-contained changes because they are easier to diagnose and roll back. ([Google SRE][3])

AWS and Microsoft's modernisation guidance says essentially the same thing at a larger scale: big-bang migrations create transformation risk; incremental replacement through a stable façade reduces that risk. ([AWS Documentation][4])

---

# There is one release-blocking exception

Before shipping v5, classify every currently known manifestation as:

```text
architecture debt only
        or
observable incorrect v5 behaviour
```

For the first:

> defer.

For the second:

> bounded fix before v5.

For example, if `materializeSelectedHosts` currently produces behaviour contrary to a **supported v5 contract**, don't ship that known wrong behaviour merely because RIG-132 is deferred.

Fix the leaf:

```text
materializeSelectedHosts
    ↓
use current interpreted host semantics
```

without attempting the entire semantic-model collapse.

Then the v5.1 migration replaces the temporary arrangement structurally.

This is entirely compatible with Branch by Abstraction: the existing system stays functionally correct while the underlying architecture migrates.

---

# I would therefore make the decision:

[
\boxed{\textbf{Semantic-model collapse after v5.0.0, starting immediately in v5.1.}}
]

But with these **pre-v5 conditions**:

1. **RIG-131 lands.**
2. **The no-new-semantic-authority ratchet lands.**
3. **The existing duplicate/bypass inventory is committed as explicit debt.**
4. **Any known v5-observable correctness defect is fixed or its capability claim downgraded.**
5. **No semantic-model runtime is introduced into target repos.**

Then ship.

Afterwards, don't “rewrite the spine.” Use the established migration pattern:

[
\boxed{
\text{Expand}
\rightarrow
\text{Migrate}
\rightarrow
\text{Contract}
}
]

with a narrow waist inserted first.

That is the part I think resolves the last architectural uncertainty: **you have an established solution for the end-state, and an established solution for getting there without betting the release on a rewrite.**

[1]: https://martinfowler.com/bliki/BranchByAbstraction.html?utm_source=chatgpt.com "Branch By Abstraction"
[2]: https://martinfowler.com/bliki/ParallelChange.html?collections=null&utm_source=chatgpt.com "Parallel Change"
[3]: https://sre.google/workbook/canarying-releases/?utm_source=chatgpt.com "Google SRE - Canary Release: Deployment Safety and Efficiency"
[4]: https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html?utm_source=chatgpt.com "Strangler fig pattern - AWS Prescriptive Guidance"
