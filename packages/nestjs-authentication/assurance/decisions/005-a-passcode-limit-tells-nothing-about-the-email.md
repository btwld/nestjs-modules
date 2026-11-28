---
id: AUTHN-DEC-005
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-024
---

# A passcode limit tells nothing about the email

## Context and Problem Statement

Password recovery and verification answered an unknown email as they answer
one that is sent a passcode, but a known email past its passcode rate limit
got the OTP port's 429. The limit told a caller which emails have an
account. And a passcode setting the app gave replaced the defaults whole, so
an app that set only an expiry lost the rate limit without a warning. How
does a passcode request stay silent about the email, and how does the limit
stay on?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Answer a rate-limited request as for an unknown email, and merge the
  passcode settings with their defaults per field, warning when either rate
  value is 0.
- Document that the 429 tells a caller the email is known.
- Document that a passcode setting replaces the defaults whole.

## Decision Outcome

Chosen option: "Answer a rate-limited request as for an unknown email, and
merge the passcode settings with their defaults per field, warning when
either rate value is 0". Past the limit, recovery and verification send
nothing and answer with the same status and body as for an unknown email;
any other passcode failure is passed on. Each passcode field an app gives
replaces only that default, and a rate value of 0, which turns the limit
off, is warned about.

### Consequences

- The answer relies on the OTP port's contract: a rate-limit refusal is an
  HttpException with status 429. An OTP port that signals its limit another
  way is not covered, and its refusal reaches the caller.
- A caller past the limit is not told so; the answer is the same as for a
  request that sends.

### Confirmation

AUTHN-SEC-024, with its covering tests in `assurance/manifest.lock.md`. The
per-field merge and the warning are AUTHN-INV-022 and AUTHN-INV-002.

## Pros and Cons of the Options

### Document the 429

- Bad, because every app with a rate limit would tell callers which emails
  have an account.

### Document the whole replacement

- Bad, because an app that sets one passcode field still loses the rate
  limit without being told.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record and the OTP port's
contract on 2026-11-28.
