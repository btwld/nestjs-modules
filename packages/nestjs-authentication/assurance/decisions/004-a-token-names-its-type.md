---
id: AUTHN-DEC-004
status: accepted
date: 2026-11-27
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - AUTHN-SEC-016
  - AUTHN-SEC-017
  - AUTHN-SEC-064
---

# A token names its type, and the two types never share a key

## Context and Problem Statement

Tokens carried no type claim: an access and a refresh token were told apart
only by the keys that signed them. Equal secrets were only warned about, and
a shared key pair was not noticed at all. With one key for both, a refresh
token worked as a bearer token and an access token minted new tokens. How
are the two types kept apart?

## Decision Drivers

Not recorded in the source.

## Considered Options

- A `token_use` claim, written by the module's signer and checked by its
  verifier, and a startup refusal of shared keys.
- The claim alone.
- The startup refusal alone.
- Document that the two need separate keys.

## Decision Outcome

Chosen option: "A `token_use` claim, written by the module's signer and
checked by its verifier, and a startup refusal of shared keys". Every token
the module signs carries `token_use`, `access` or `refresh`, and its verifier
refuses a token of the other type, or of none, whatever the keys. Startup
refuses access and refresh settings that share a secret, a public key or a
private key, or that name keys of one key pair in any of their key fields.

### Consequences

- Tokens issued before the claim are refused; callers sign in again.
- A verifier an app supplies through `ports.jwt`, such as one for an external
  provider's tokens, replaces the module's check and does its own.
- Key material that cannot be read as a key is compared by its bytes only.

### Confirmation

AUTHN-SEC-016, SEC-017 and SEC-064, with their covering tests in
`assurance/manifest.lock.md`.

## Pros and Cons of the Options

### The claim alone

- Bad, because a shared key is still a misconfiguration nothing reports.

### The startup refusal alone

- Bad, because it covers only keys the module can compare; an app's own key
  handling could still let one type pass as the other.

### Document it

- Bad, because it leaves the confusion open for every app that shares a key.

## More Information

Decided by Marshall Sorenson on 2026-11-25; the claim name and the record on
2026-11-27.
