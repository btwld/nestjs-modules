---
id: AUTHN-DEC-014
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-008
---

# Local sign-in has no "no user" branch

## Context and Problem Statement

AUTHN-SEC-008 stated that when validating local credentials returns no user,
the sign-in is refused with `LocalInvalidCredentialsException`. The local
strategy validates through `LocalService`, which returns the user or throws,
and an app cannot replace it, so the branch that statement describes cannot
run and no test through shipped code can reach it. Is it a guarantee to
keep?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Reject the statement and remove the branch.
- Keep the statement a candidate and the branch as defence in depth.
- Reject the statement and keep the branch.

## Decision Outcome

Chosen option: "Reject the statement and remove the branch". Removing it
opens nothing: if validating ever returned no user, the strategy would hand
Passport no user, Passport would fail the authentication, and the guard
would refuse the sign-in with a 401. A sign-in with `LocalService` replaced
by one that returns no user was refused with a 401 both with the branch and
without it.

### Consequences

- The branch is removed in the docs commit.
- A sign-in that finds no user is refused by `LocalService` itself, as
  AUTHN-SEC-003 states.

### Confirmation

AUTHN-SEC-008 is rejected; AUTHN-SEC-003 covers the refusal of an unknown
username.

## Pros and Cons of the Options

### Keep it as defence in depth

- Bad, because the guard already refuses a sign-in with no user, so the
  branch adds a second refusal no call can reach.

### Reject it and keep the branch

- Bad, because it keeps code that no test can reach and no statement
  describes.

## More Information

Decided by Marshall Sorenson on 2026-11-28.
