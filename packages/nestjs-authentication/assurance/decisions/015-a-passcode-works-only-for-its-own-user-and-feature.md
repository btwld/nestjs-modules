---
id: AUTHN-DEC-015
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-025
  - AUTHN-SEC-026
  - AUTHN-SEC-027
  - AUTHN-SEC-028
  - AUTHN-SEC-029
---

# A passcode works only for its own user and feature

## Context and Problem Statement

Password recovery and verification each send a passcode to an email and
later act on whoever presents it. Whom is a passcode made for, where is it
sent, and what may it be used for?

## Decision Drivers

Not recorded in the source.

## Considered Options

Not recorded in the source.

## Decision Outcome

Chosen option: a passcode is created for the user the email names, with the
feature's own passcode settings, and sent only to that email. A password
update sets the password only for the user the passcode was made for, and
only when the passcode validates and that user still exists; the user is
then notified and their recovery passcodes cleared. A passcode is checked
only within its feature's own category and namespace, and a confirmation
whose passcode does not validate, or whose user is not found, is refused
with a 400.

### Consequences

- A verification passcode cannot reset a password, and a recovery passcode
  cannot confirm an email.
- A password update clears only that user's recovery passcodes.

### Confirmation

AUTHN-SEC-025 to SEC-029, with their covering tests in
`assurance/manifest.lock.md`: the recovery and verification flows end to
end, through the real services and controllers.

## More Information

Approved by Marshall Sorenson on 2026-11-25 with the extracted statements;
accepted on 2026-11-28, when their real covers landed.
