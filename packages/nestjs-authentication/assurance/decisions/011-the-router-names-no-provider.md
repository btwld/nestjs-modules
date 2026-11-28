---
id: AUTHN-DEC-011
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-045
  - AUTHN-SEC-046
---

# The router names no provider

## Context and Problem Statement

The provider router's refusals echoed the provider a caller asked for, and a
provider guard's unexpected error went into the 500's safe message word for
word. The router looked providers up on a plain object, so a name the object
inherits, such as `constructor`, gave a 500 instead of a 400. What may the
router's refusals say, and which names are providers?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Send a fixed message from each router refusal, keep the provider and the
  guard's error in the context, and look providers up among the guards
  record's own entries only.
- Document the echo and the lookup.

## Decision Outcome

Chosen option: "Send a fixed message from each router refusal, keep the
provider and the guard's error in the context, and look providers up among
the guards record's own entries only". The message part applies
SHARED-DEC-015: either message may be sent, so neither holds more than is
safe on the wire. The lookup and the decision not to echo the provider are
this record's.

### Consequences

- Logs find the provider, and for a wrapped failure the guard's error, in
  the exception's context.
- An HTTP exception a provider guard throws is still passed through
  unchanged, so its message is the provider guard's own.

### Confirmation

AUTHN-SEC-045 and AUTHN-SEC-046, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Document it

- Bad, because a caller would still be told which names it tried, and the
  500 would still repeat a provider guard's internals.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record on 2026-11-28.
