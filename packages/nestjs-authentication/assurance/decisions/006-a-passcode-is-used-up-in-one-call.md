---
id: AUTHN-DEC-006
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-065
  - AUTHN-SEC-030
---

# A passcode is used up in one call

## Context and Problem Statement

Updating a password through recovery and confirming a user checked their
passcode with the OTP port's validate, and cleared the user's passcodes only
after the work was done, finding the user to clear by email. A passcode was
checked in one call and removed in another, and the clear could reach a user
other than the one the passcode was made for. How does a flow use a passcode
once, and clear only its own user's?

## Decision Drivers

Not recorded in the source.

## Considered Options

- A required OTP port consume, wired to the OTP module's consume command,
  that returns the passcode's user and removes the passcode in one call; the
  flows clear by that user.
- The same, together with a change in the repository so that a passcode used
  at the same time by two requests is refused for one of them, proved by a
  test that races two uses.
- Keep validate, then clear.

## Decision Outcome

Chosen option: "A required OTP port consume, wired to the OTP module's
consume command, that returns the passcode's user and removes the passcode
in one call; the flows clear by that user". Neither flow validates a passcode
and then clears it. Each then clears its feature's passcodes of only the user
the passcode was made for. Whether two concurrent uses of one passcode can
both succeed is the consume handler's and the app's transaction's.

AUTHN-SEC-030's wording, decided in AUTHN-DEC-003, is superseded here: with
no handler for the confirmation, nobody is confirmed and the user's other
verification passcodes are not cleared. It said the passcode is not cleared;
the passcode is now used up before the confirmation, so a failed or unhandled
confirmation uses it up, and the user requests a new one. The rest of
AUTHN-DEC-003 stands.

### Consequences

- An app's OTP port settings need a consume command.
- A confirmation that fails after the passcode is used up leaves the user
  without a passcode; they request a new one.
- For a passcode to be single-use under concurrent requests, the consume
  handler runs inside a transaction.

### Confirmation

AUTHN-SEC-065 and AUTHN-SEC-030, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### With a repository change and a race test

- Bad, for now, because the guarantee belongs to the consume handler and the
  repository it uses, not to this module; it is left to the OTP module's
  slice.

### Keep validate, then clear

- Bad, because a passcode is checked in one call and removed in another, and
  the clear can reach a user the passcode was not made for.

## More Information

Decided by Marshall Sorenson on 2026-11-27; the record and the superseded
wording on 2026-11-28.
