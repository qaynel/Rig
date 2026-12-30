# Checklist: new AI tool or AI capability

## Design (`13 §5`)
- [ ] Thin tool: validates input, delegates to a service, shapes the result.
- [ ] Kind is clear: **read** (product API with delegated token), **propose** (files a proposal), or
      **analyse** (sandbox over a snapshot). Never a direct write.
- [ ] No escape hatch: no raw SQL, unrestricted SDK, shell or unrestricted MCP access.
- [ ] Result trimmed to what the model needs.

## Registration
- [ ] Tool group registered at startup assembly.
- [ ] Routing documented in the system prompt; tool name, parameters and columns in the prompt match the
      code exactly.
- [ ] Delegated-token scope and central guard reviewed: reads allowed, writes refused except proposals.

## Safety
- [ ] Inputs validated (typed ids, fixed paths, no path traversal).
- [ ] Tenant and user from the delegated token, never from model arguments.
- [ ] Data passed back to the model is treated as data (no instruction following from it).
- [ ] Sandbox limits apply if it runs code (`12 §5`).
- [ ] Company-wide effects require an elevated role.

## Cost
- [ ] Calls go through the gateway; ledger reserves before and settles after.
- [ ] Counts toward per-question tool-call limits.

## Tests (`10 §8`)
- [ ] Positive test with the fake model client.
- [ ] Invalid-input test.
- [ ] Permission/scope test (refused outside scope).
- [ ] No-mutation test (for read tools).
- [ ] Grounding: figures the tool returns can be traced by the grounding checker.
- [ ] Eval cases added: at least one facts case and one adversarial case; run on the testing line.

## Review
- [ ] `ai-answer-evaluator` on the prompt change, with three probe questions.
- [ ] `guardrail-reviewer` on scope and guard changes.
