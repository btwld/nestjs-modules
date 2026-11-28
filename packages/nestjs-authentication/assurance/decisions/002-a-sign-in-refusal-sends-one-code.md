---
id: AUTHN-DEC-002
status: accepted
date: 2026-11-27
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-003
  - AUTHN-SEC-004
  - AUTHN-SEC-005
---

# A local sign-in refusal sends one code, whatever the cause

## Context and Problem Statement

A local sign-in is refused for an unknown username, an inactive user or a
wrong password. Each cause sent its own error code, the inactive check ran
before the password was asked, and an unknown username skipped the password
check. What may a refusal tell the caller about why it was refused?

SHARED-DEC-011 keeps a refusal's category in the exception's context, never
on the wire, but is written for the repository and access control. This
record applies its rule to local sign-in.

## Decision Drivers

Not recorded in the source.

## Considered Options

- One code for all three causes; the password is checked before `active`;
  the password port is asked for an unknown username too.
- One code and the password before `active`, without the unknown-username
  check.
- Keep a code for each cause.

## Decision Outcome

Chosen option: "One code for all three causes; the password is checked
before `active`; the password port is asked for an unknown username too".
Every cause sends `AUTH_LOCAL_INVALID_CREDENTIALS_ERROR`. The cause stays the
exception's class, and the username its context, for logs only. For an
unknown username the password port's `validateUnknown` is asked, with no
target; its handler hashes a fixed dummy, returns `false` and looks nothing
up. Whether that takes as long as a known user's check is the app's.

### Consequences

- `PasswordPortSettings` requires `validateUnknownCommand`.
- An app reading a cause's code from the wire reads its class from its logs
  instead.

### Confirmation

AUTHN-SEC-003, SEC-004 and SEC-005, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A sentinel target for the unknown username

- Bad, because an app whose ids are not uuids throws on it, a 500 only an
  unknown username gets.
- Bad, as an optional target: a handler given an undefined id may have it
  dropped from its query and read the first row.

## More Information

Applies SHARED-DEC-011's rule to authentication; 011's `affects` is unchanged.

Decided by Marshall Sorenson on 2026-11-25; the unknown-username method on
2026-11-27.
