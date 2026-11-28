---
id: ACCESS-DEC-015
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-045
---

# A CRUD policy refusal sends what every access refusal sends

## Context and Problem Statement

ACCESS-SEC-045 states what a CRUD policy refusal holds: an
AccessRefusedException whose context holds the refusal and the refused
fields. Its covers check the exception and its context, not the response
body it is sent as (ACCESS-FND-007). Does the policy's refusal need a cover
of its own for what it sends, under SHARED-DEC-011 and SHARED-DEC-015?

## Decision Drivers

- SHARED-DEC-011: a refusal's message names the action and what it
  governs; its category stays in the context.
- SHARED-DEC-015: an exception's message is wire-safe.
- A guarantee the exception class holds for every caller is tested once.

## Considered Options

- Settle it: the message is the exception class's, whoever throws it.
- Add a cover of the CRUD policy refusal's body through a real CRUD app.

## Decision Outcome

Chosen option: "Settle it". AccessRefusedException's constructor takes only
the refusal's details and builds its message from the action and the
resource, "Not allowed to %s %s"; no thrower, the CRUD policy included,
can give it another. What any access refusal sends is what the CRUD
policy's sends.

### Consequences

- Good, because the body is tested where it is decided, the exception
  class, not once per thrower.
- Bad, because a thrower that wrapped or replaced the exception would not
  be caught here; none does.

### Confirmation

`src/gateways/http/__tests__/access-control.e2e-spec.ts` › "checks the
fields a handler names under the grant the route let the caller in on"
(ACCESS-SEC-023): through a real application, a field refusal is sent with
the message "Not allowed to update user", while the refusal and the
refused fields are in the exception's context only. ACCESS-SEC-045's own
covers, in `access-control-crud.policy.spec.ts`, show the policy's refusal
is that exception.

## More Information

Settles ACCESS-FND-007. Decided by Marshall Sorenson on 2026-11-28.
