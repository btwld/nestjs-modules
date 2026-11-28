---
id: AUTHN-DEC-003
status: accepted
date: 2026-11-27
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-030
---

# Verification sets nothing on the user; active means only allowed in

## Context and Problem Statement

`active === true` is authentication's only sign-in gate, for local, bearer
and refresh sign-in. Email verification sent a passcode to any existing
email whatever `active` was, and confirming it set `active` to `true`. One
flag meant both "has verified their email" and "is allowed in", so a user an
app had turned off could turn themselves back on by verifying. What does
deactivation mean, and what may verifying change?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Verification sets nothing: confirming sends a user-port command of its
  own, and the app decides what confirming does.
- Keep one flag, but refuse to send or confirm verification for a user who
  has been active before.
- Keep it, and document that suspending a user needs another mechanism.

## Decision Outcome

Chosen option: "Verification sets nothing: confirming sends a user-port
command of its own, and the app decides what confirming does". Confirming a
passcode sends `confirmEmailCommand` for the passcode's user; its handler
returns the user, or `null`. `active` means only "allowed to sign in". With
no handler for the command, confirming fails and confirms nobody; whatever
the port throws is kept in the context, and the refusal's messages name
neither the command nor the bus.

### Consequences

- `UserPortSettings` requires `confirmEmailCommand`.
- The user port's `update` had no other caller, and is removed with
  `updateCommand` and `UpdateUserCommandInterface`.
- An app that activated new accounts through verification does so in its
  confirm handler.

### Confirmation

AUTHN-SEC-030, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Refuse verification for a user who has been active before

- Bad, because it needs a "was active" fact the user port does not report.

### Document that suspension needs another mechanism

- Bad, because it leaves the reactivation path open for every app that turns
  users off with `active`.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record and the removal of
`update` on 2026-11-27. AUTHN-SEC-030's wording is superseded by
AUTHN-DEC-006 (2026-11-28).
