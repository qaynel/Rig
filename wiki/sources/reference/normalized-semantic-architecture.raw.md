<!-- Captured verbatim 2026-08-25. Outside analysis supplied by the intent
owner in response to the structural-nondeterminism investigation
(reasoning/2026-08-25-escaping-the-quadratic.md). Held as written, per
sources/ convention. Assessment — what this project accepts, adjusts and
declines — is in reasoning/2026-08-25-semantic-model-assessment.md.

Note: the document addresses the reader as "Manoj"; this project's intent
owner is Vaibhav Kodiyan. Treat it as general architectural analysis that was
given repo context, not as a document authored against this repo's
constraints — it does not know about the Tier-1 markdown-only rule or the
project's own retrospective on over-engineered governance. -->

Yes. With the additional repo context, I’d sharpen the answer considerably.

There **is** an established solution family for exactly this shape of problem, but it is not one single GoF-style pattern. The closest accurate name for what Rig needs is:

# **Canonical Semantic Model + Generated Projections + Narrow Waist + Architectural Fitness Functions**

Or, less academically:

> **Author intent once; derive everything else; force all behaviour through one small contract; mechanically prevent the architecture from expanding back out.**

That is much stronger and more precise than merely saying “use DRY.”

---

## 1. Your repo diagnosis matches established theory remarkably well

The original DRY principle really does say that every piece of knowledge should have one authoritative representation. It explicitly talks about duplicated **knowledge**, including specifications and processes—not merely duplicate code. ([Pragmatic Bookshelf][1])

So this:

```text
Host A:
  capability table
  MCP table
  renderer decision
  installer decision
  documentation statement
  acceptance case
```

is **not six facts**.

It is something closer to:

```text
              Host semantic model
                      │
            ┌─────────┼──────────┐
            ▼         ▼          ▼
         runtime     docs       tests
```

The important move is therefore not:

```text
compare(copy1, copy2)
compare(copy2, copy3)
compare(copy1, copy3)
```

It is:

```text
projection1 = derive(model)
projection2 = derive(model)
projection3 = derive(model)
```

That distinction is established.

---

# 2. The formal architectural pattern I'd use is a **Semantic Model**

This is the missing term I would introduce into RIG-132.

Don't merely call some JSON file a “single source of truth.”

Create an actual **semantic/domain model** describing what Rig knows.

For example:

```text
RigModel
│
├── hosts
│   ├── claude
│   │   ├── skillInstallation
│   │   ├── mcpDisposition
│   │   ├── ruleLocation
│   │   ├── supportGrade
│   │   └── evidence
│   │
│   └── openclaw
│       └── ...
│
├── lifecycle
│   ├── install semantics
│   └── uninstall semantics
│
├── capabilities
│
├── rules
│
└── release contracts
```

Then:

```text
                    Semantic Model
                          │
              ┌───────────┼────────────┐
              │           │            │
              ▼           ▼            ▼
          renderers     installers    docs
              │           │            │
              ├───────────┼────────────┤
                          ▼
                     acceptance
```

This is essentially the territory of **model-driven development / DSLs / code generation**.

Martin Fowler's DSL catalogue explicitly discusses generation from a semantic model. ([martinfowler.com][2])

And there is an unusually relevant current example: in July 2026, Fowler's site published an article specifically about **using DSLs and semantic models to make LLM-assisted development more reliable**. The article argues that the durable source of truth should be the DSL/semantic model, with the LLM operating within those abstractions rather than repeatedly reconstructing intent from prose. ([martinfowler.com][3])

That is almost exactly your situation.

---

# 3. Your “narrow waist” observation is also an established architecture

This part of the repo analysis is correct.

The Internet's hourglass architecture is a classic example:

```text
       many applications
       \  |  |  |  |  /
           IP
       /  |  |  |  |  \
      many link layers
```

IETF architectural literature explicitly describes the thin waist as a **minimal common interface** between heterogeneous things above and below. ([IETF Datatracker][4])

The purpose is not merely aesthetic simplicity. It **minimises interaction** and prevents every upper component from needing knowledge of every lower component. ([IETF Datatracker][4])

That's directly applicable to Rig.

Today you apparently have something like:

```text
                  HOSTS

            A       B       C
          ↙ ↓ ↘   ↙ ↓ ↘   ↙ ↓ ↘

       renderer
       installer
       uninstaller
       MCP
       rules
       docs
       CI
```

Conceptually that's approaching:

[
M\times N
]

relationships.

Instead:

```text
                 Host definitions
               A   B   C   D   ...
                \  |  |  /
                 \ |  | /
               HOST CONTRACT
                  / | \
                 /  |  \
                /   |   \
           install render docs
```

Now each side conforms to the waist.

Approximately:

[
M+N
]

rather than:

[
M\times N
]

That isn't a mathematical guarantee for the whole program, but it is exactly the architectural purpose of the hourglass pattern: **reduce cross-product coupling**.

So I would absolutely formalise a **Rig Host Contract** or **Rig Capability IR** as the narrow waist.

---

# 4. This gives RIG-132 a better formulation

I would change its conceptual goal from:

> One home per fact.

to:

> **One canonical semantic model for each domain, with all externally consumed representations generated through a narrow interface.**

Those aren't quite the same.

“Single source of truth” by itself can still produce this:

```text
registry.json
    ↓
renderer A

registry.json
    ↓
renderer B

registry.json
    ↓
special host logic C

registry.json
    ↓
weird exception D
```

Eventually the semantics leak back out again.

Instead:

```text
Canonical facts
      ↓
Semantic model
      ↓
NARROW WAIST
      ↓
projections
```

Consumers should not reinterpret raw facts.

That distinction will matter enormously.

---

# 5. And this explains your `materializeSelectedHosts` bug perfectly

From your repo description:

> `materializeSelectedHosts` reads capabilities directly instead of through the host table.

That means the architecture looks like:

```text
             canonical host semantics
                     │
                     ▼
                HOST WAIST
               /    |    \
              /     |     \
             A      B      C

                     ▲
                     │
materializeSelectedHosts
        ─────────────┘
          bypass
```

That bypass is the defect.

Not:

> “materializeSelectedHosts contains the wrong value.”

The structural violation is:

> **A consumer bypassed the semantic boundary.**

That is vastly easier to guard.

Instead of testing:

```text
host1 works
host2 works
host3 works
...
host19 works
```

you can test an architectural property:

```text
All host-specific behaviour must flow through HostContract.
```

Now host 20 is covered before host 20 even exists.

That is the kind of **class-closing test** your repository needs.

---

# 6. The established term for your “ratchet” is **Architectural Fitness Function**

This is another piece I would rename using established terminology.

Thoughtworks' *Building Evolutionary Architectures* defines architectural fitness functions as objective, automated mechanisms that protect important architectural characteristics as the system changes. ([Thoughtworks][5])

This is almost precisely your ratchet idea:

```text
Architecture invariant:
"No second semantic authority may be introduced."

              ↓

CI fitness function

              ↓

PR fails if violated
```

Thoughtworks describes these as a way to move governance from inspection into continuous automated conformance. ([Thoughtworks][6])

So don't invent another Rig-specific concept for this.

Call them **architectural fitness functions**.

For Rig, I'd create at least these:

```text
AFF-1  No duplicated semantic authority
AFF-2  Generated artefacts reproduce cleanly
AFF-3  No host-specific bypass of HostContract
AFF-4  Every Done acceptance criterion resolves to executable evidence
AFF-5  Every supported external capability has evidence/provenance
AFF-6  Shipping-path reachability holds for every production module
AFF-7  Signed acceptance properties remain enumerable from current model
```

These live in CI.

Now the architecture **cannot silently regress**.

---

# 7. RIG-133 is also pointing toward an established testing solution

This is one of the strongest parts of your new context.

You currently sign:

```text
test case 1
test case 2
test case 3
...
test case 68
```

That's an **enumeration**.

But what you actually care about is something like:

```text
∀ supported host h:

    materialize(h)
    obeys capability policy(h)
```

That's a **property**.

Property-based testing has been established for decades. QuickCheck's original model is precisely:

1. state a property;
2. generate inputs automatically;
3. evaluate the property across those generated inputs. ([research.chalmers.se][7])

Likewise, model-based testing has long generated tests from specifications/models rather than manually maintaining all test examples. NIST describes automated test generation from models/specifications going back to the late 1990s. ([NIST][8])

So RIG-133 should be reframed as:

# **Sign the invariant, not the enumeration**

Conceptually:

### Current

```text
OWNER SIGNATURE
      │
      ▼
[host1 case]
[host2 case]
[host3 case]
...
[host68 case]
```

Adding a case changes the signed object.

### Better

```text
OWNER SIGNATURE
       │
       ├── invariant/property
       │
       └── trusted generator semantics
                 │
                 ▼
           canonical model
                 │
          ┌──────┼──────┐
          ▼      ▼      ▼
        case1  case2  caseN
```

Adding host 20 changes:

```text
model
```

but not:

```text
definition of correctness
```

That's exactly the separation you want.

### Important caveat

The literature doesn't specifically say:

> “cryptographically sign a property instead of test cases.”

**That part is our application to Rig.**

But the underlying pattern—properties/specifications + automatic case generation—is absolutely established. ([research.chalmers.se][7])

And architecturally, it is a much better thing to sign.

---

# 8. I'd separate three things that currently appear entangled

This may be the single most useful structural modification.

## A. **Normative intent**

Owner controlled.

```text
What does correct mean?
```

Examples:

```text
Manual hosts must never receive automatic writes.

Uninstall must undo precisely the attributable effects of install.

Unsupported external behaviour must not be advertised as supported.
```

This is what you sign.

---

## B. **Domain facts/model**

Machine-readable.

```text
Which hosts exist?
What capability does each have?
What evidence supports that?
```

Example:

```yaml
hosts:
  openclaw:
    mcp:
      disposition: manual
      evidence: wire/openclaw-2026-08-25.json
```

---

## C. **Derived evidence**

Generated.

```text
tests
docs
configuration
adapter tables
manifests
host matrices
```

So:

[
\text{Intent}
+
\text{Model}
\xrightarrow{\text{generator}}
\text{Derived system}
]

That is much cleaner than signing artefacts that contain all three intermixed.

---

# 9. External vendor facts are a different category

Your repo analysis is correct here too.

These cannot be solved internally.

Suppose Rig says:

```text
Cursor reads file X.
```

There are only three legitimate states:

```text
verified
unsupported
unknown
```

Not:

```text
"the spec says so because an agent once inferred it"
```

I'd therefore put provenance directly into the semantic model:

```yaml
cursor:
  rules:
    path: ".cursor/rules"
    status: verified
    evidence:
      type: first-wire
      receipt: receipts/cursor/rules-2026-08.json
```

Then generation can enforce:

```text
if status == verified:
    docs may say "supported"

if status == unknown:
    docs may say "unverified"

if status == unsupported:
    docs may say "not supported"
```

You have just made:

> undocumented certainty about third-party behaviour

**unrepresentable in generated documentation**.

That's far stronger than reviewing prose later.

---

# 10. So the four finding classes become architectural obligations

Your repo's classification is excellent. I'd convert it into this:

| Finding class                    | Established mechanism                        | Rig implementation                |
| -------------------------------- | -------------------------------------------- | --------------------------------- |
| Duplicated knowledge             | DRY + semantic model + generation            | **RIG-132**                       |
| Miswired/unreachable composition | Narrow waist + architecture fitness function | **RIG-125**                       |
| False Done                       | Executable specification / traceability      | **RIG-131**                       |
| External claim                   | Evidence/provenance + real integration test  | **RIG-110-ish / first-wire work** |
| Frozen enumerated coverage       | Property/model-based testing                 | **RIG-133**                       |
| Review convergence               | Defect taxonomy / process metric             | **RIG-130**                       |

Now you aren't fixing bugs.

You're **eliminating the mechanisms that generate each class**.

That is the right abstraction level.

---

# 11. The final target architecture I'd recommend

```text
                 ┌────────────────────┐
                 │  Normative Intent  │
                 │   owner-signed     │
                 │                    │
                 │ invariants         │
                 │ policies           │
                 │ semantics          │
                 └─────────┬──────────┘
                           │
                           ▼
                 ┌────────────────────┐
                 │ Canonical Semantic │
                 │       Model        │
                 │                    │
                 │ hosts              │
                 │ capabilities       │
                 │ provenance         │
                 │ lifecycle          │
                 └─────────┬──────────┘
                           │
                    NARROW WAIST
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
     runtime             docs              tests
        │                  │                  │
        ▼                  ▼                  ▼
    adapters            matrices       generated cases
        │
        ▼
   install/uninstall

────────────────────────────────────────────────────

             ARCHITECTURAL FITNESS FUNCTIONS

    no alternate authority
    no waist bypass
    generated tree clean
    Done → evidence
    external claim → receipt
    property coverage → complete

────────────────────────────────────────────────────

                STOCHASTIC REVIEW

                defence in depth
                NOT correctness oracle
```

That's the architecture I'd aim for.

---

# 12. And this gives you a **finite closure condition**

I would slightly modify the stopping rule in the repo context.

Don't stop because:

```text
two LLM reviews found no new class
```

alone.

That's still probabilistic.

Stop when the structural conditions are deterministically true:

$$
\begin{aligned}
C =;&
\text{all semantic facts have one authority}\
&\land\text{all projections are generated}\
&\land\text{all architectural fitness functions pass}\
&\land\text{all signed properties enumerate over the current model}\
&\land\text{all Done claims resolve to executable evidence}\
&\land\text{all external claims have evidence or are downgraded}
\end{aligned}
$$

Then use:

> **zero new finding classes across two independent reviews**

as a *confidence criterion*, not the mathematical definition of completion.

That's an important distinction.

---

# What I would call the solution in the design docs

I would not call it merely “DRY.”

I'd write:

> ## **Normalized Semantic Architecture**
>
> Rig maintains one canonical semantic representation for each domain fact. All runtime, configuration, documentation, and verification representations are generated or projected from that model through a narrow contract. Architectural fitness functions prevent independent authorities or bypass paths from being introduced. Acceptance is expressed as signed properties over the semantic model rather than a frozen enumeration of examples.

“Normalized Semantic Architecture” is **our descriptive name**, not an established industry label.

Underneath it, though, every mechanism is established:

[
\boxed{
\begin{array}{c}
\text{DRY / Single Authority}\
+\
\text{Semantic Model / Model-Driven Generation}\
+\
\text{Narrow-Waist Architecture}\
+\
\text{Property/Model-Based Testing}\
+\
\text{Architectural Fitness Functions}
\end{array}}
]

For an LLM-heavy repository, the recent work on DSLs is especially pertinent: a semantic model gives the model a constrained vocabulary and executable harness rather than asking it to infer architecture afresh from thousands of prose relationships. ([martinfowler.com][3])

## The implementation order I would now use

**RIG-132 → RIG-133 → RIG-125 → RIG-131**, with **RIG-130 running alongside**, then resolve the external first-wire inventory.

Why:

```text
RIG-132  shrinks the state space
   ↓
RIG-133  makes coverage grow with that state space
   ↓
RIG-125  tests architectural/composition properties
   ↓
RIG-131  prevents false closure
   ↓
RIG-130  tells you whether independent review is converging
```

That, Manoj, is the first version of the plan where I would be comfortable saying **there is a structural reason the loop should terminate**, rather than merely hoping another round of fixes finally clears the backlog.

[1]: https://media.pragprog.com/titles/tpp20/dry.pdf?utm_source=chatgpt.com "The Pragmatic Programmer"
[2]: https://martinfowler.com/dslCatalog/modelAwareGeneration.html?utm_source=chatgpt.com "Model-Aware Generation"
[3]: https://martinfowler.com/articles/llm-and-dsls.html?utm_source=chatgpt.com "DSLs Enable Reliable Use of LLMs"
[4]: https://datatracker.ietf.org/doc/rfc3439/?utm_source=chatgpt.com "RFC 3439 - Some Internet Architectural Guidelines and Philosophy"
[5]: https://www.thoughtworks.com/content/dam/thoughtworks/documents/books/bk_building_evolutionary_architectures_second_edition_free_chapter.pdf?utm_source=chatgpt.com "Building Evolutionary Architectures"
[6]: https://www.thoughtworks.com/insights/articles/fitness-function-driven-development?utm_source=chatgpt.com "Fitness function-driven development | Thoughtworks"
[7]: https://research.chalmers.se/en/publication/237427?utm_source=chatgpt.com "QuickCheck: A lightweight tool for random testing of Haskell programs"
[8]: https://www.nist.gov/publications/test-generation-using-model-checking-and-specification-mutation?utm_source=chatgpt.com "Test Generation Using Model Checking and Specification Mutation | NIST"
