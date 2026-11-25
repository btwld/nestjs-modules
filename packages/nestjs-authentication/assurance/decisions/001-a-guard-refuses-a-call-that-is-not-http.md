---
id: AUTHN-DEC-001
status: accepted
date: 2026-11-25
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-038
  - AUTHN-SEC-039
  - AUTHN-SEC-040
---

# A guard refuses a call that is not HTTP

## Context and Problem Statement

A microservice that inherits the application's configuration runs its
global guards on message handlers. There, the request a Passport strategy
reads is the message payload, which the caller writes. What should a guard
built with `AuthGuard()` do with a call that is not HTTP?

## Decision Drivers

Not recorded in the source.

## Considered Options

- `getRequest` throws `AuthTransportUnsupportedException` off HTTP; a
  subclass that overrides `getRequest` opts its transport in.
- Refuse on the call's type (`getType()`).

## Decision Outcome

Chosen option: "`getRequest` throws `AuthTransportUnsupportedException` off
HTTP; a subclass that overrides `getRequest` opts its transport in".
`AuthRouterGuard` refuses the same way, before reading a provider.

### Consequences

Not recorded in the source.

### Confirmation

AUTHN-SEC-038, SEC-039 and SEC-040, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Refuse on the call's type

- Bad, because it broke guards that override `getRequest`.

## More Information

Source (local, untracked):
`.claude/backup/plans/branch-followup-handoff.md:129-137, 164-167`;
commits `f400c665`, `6673e88a`.

Decided by Marshall Sorenson on 2026-11-14. Accepted on 2026-11-25; its
entries are accepted as each gains a cover through the real component.
