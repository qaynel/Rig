# Checklist: new backend module or endpoint

## Structure (`06 §1`)
- [ ] `router.py` (HTTP only), `service.py` (logic), `repository.py` (data), `models.py`, `schemas.py`.
- [ ] No business logic in the router; no HTTP concepts in the service; no router-to-router calls.
- [ ] Follows the neighbouring modules' conventions.

## Registration (`06 §3`)
- [ ] Router included in the app factory under the API prefix.
- [ ] Background tasks listed in the task app's includes.
- [ ] Guard allowlists updated if the endpoint must work for a fenced product line.
- [ ] Delegated-token scope updated only if an AI feature must read it (never to allow AI writes).
- [ ] Frontend route/nav/locales if user-facing.

## Contract
- [ ] Request and response models typed; validation errors return 4xx with a clear message.
- [ ] Domain errors mapped to status codes in one place; users see a reference id on 5xx.
- [ ] Generated API client regenerated from the running API; frontend types updated.

## Security and data
- [ ] Auth dependency on the route; role/permission check where needed.
- [ ] Tenant from the authenticated identity; every query filters by it.
- [ ] Optimistic locking for edits (version → 409).
- [ ] Audit ledger for value changes; soft delete for business records.
- [ ] Reads bounded; values bound (no string-built SQL).
- [ ] Feature gated per tenant if it is a module/flagged feature.

## Variants
- [ ] `checklists/variant-awareness.md` walked if the endpoint is shared across variants.

## Tests
- [ ] Happy path, invalid input, unauthenticated, wrong role, wrong tenant, not found, conflict.
- [ ] No-mutation test for read endpoints.
- [ ] Contract test if a fixture/real pair exists.

## Docs
- [ ] Architecture/module map and API reference updated; task router line added in the harness.
