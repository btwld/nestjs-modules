---
id: AUTHN-DEC-010
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-FEAT-031
---

# Express only

## Context and Problem Statement

The guard and strategy factories hard-coded that the platform is Express, so
their Fastify branches, which threw `NotImplementedException`, could never
run, and nothing told an app which platform the module supports. Which
platforms does the module support?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Remove the dead branches and document Express as the one platform.
- Support Fastify.

## Decision Outcome

Chosen option: "Remove the dead branches and document Express as the one
platform". `AuthGuard` extends Passport's guard and `PassportStrategyFactory`
returns Passport's strategy class; their signatures are unchanged. The
README states that the module runs on Nest's Express platform only.

### Consequences

- An app on Fastify is told up front that the module does not support it.

### Confirmation

AUTHN-FEAT-031, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Support Fastify

- Bad, because it is a new platform to build and test for, which no app has
  asked for.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the record on 2026-11-28.
