---
id: AUTHN-DEC-008
status: accepted
date: 2026-11-28
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-067
---

# Sign-in strategies come from one registration

## Context and Problem Statement

Sign-in strategies register with Passport under fixed names, and Passport
keeps one strategy per name for the whole process. With two registrations of
the module that configure strategies, the last strategy built verified every
registration's guards, and each registration added its own application-wide
guard and interceptor. The README recommended `register` for feature-scoped
authentication. How are several registrations kept from replacing each
other's strategies?

## Decision Drivers

Not recorded in the source.

## Considered Options

- Refuse at startup a second registration in the application that
  configures any sign-in strategy, and correct the README.
- Refuse only a second registration that configures a strategy name already
  built in another.
- Document that `register` is not feature-scoped, and correct the README.

## Decision Outcome

Chosen option: "Refuse at startup a second registration in the application
that configures any sign-in strategy, and correct the README". A
registration that configures no strategy, for example one that signs tokens
with other keys, still starts.

The check counts registrations within one application, not within the
process: tests build applications one after another in one process, and a
process-wide count would refuse each one after the first. Two applications
in one process that both configure strategies still replace each other's;
the README says to run one application per process or configure strategies
in one.

### Consequences

- An application that configures strategies in more than one registration
  no longer starts.
- Narrowing the refusal later to the same strategy name relaxes it and
  breaks no one; widening it later would.

### Confirmation

AUTHN-SEC-067, with its covering tests in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### Only the same strategy name

- Bad, because each registration would still add its own application-wide
  guard and interceptor, and the rule is harder to state.

### Document it

- Bad, because a second registration's strategy would still replace the
  first's without a word.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the scope and the record on
2026-11-28.
