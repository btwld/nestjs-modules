---
id: ACCESS-DEC-014
status: accepted
date: 2026-11-25
decision-makers: [Marshall Sorenson]
consulted: []
informed: []
affects:
  - ACCESS-SEC-039
  - ACCESS-SEC-040
  - ACCESS-SEC-041
  - ACCESS-SEC-042
  - ACCESS-SEC-043
  - ACCESS-SEC-044
  - ACCESS-SEC-045
---

# A query field must be a response path

## Context and Problem Statement

Under SHARED-DEC-008, access-control field rules name API paths, and a
CRUD query names columns. The CRUD policy checked each query field by the
name the request gave it. Where a response schema renames a column, the
column name was checked against rules written for the API name, so a rule
on the API name did not reach a query on the column. How should the
policy check a query field?

## Decision Drivers

- SHARED-DEC-008: each rule layer names what it governs.
- A response schema that transforms the record has no output the policy
  can list.

## Considered Options

- Check a query field under its API path too, through a mapping CRUD
  gives from each column to the path the response sends it at.
- Refuse a query field that is not one of the route's response paths.
- Document it: a hide on a queryable column belongs in the authority.
- Refuse at startup when a schema renames a field a rule names.

## Decision Outcome

Chosen option: "Refuse a query field that is not one of the route's
response paths".

- CRUD gives each request its route's response paths (CRUD-INV-031).
- A query field that is not one of them is refused, to every caller.
- When a route's response paths can't be described, every query field is
  refused to a caller whose read of the resource a rule naming fields
  limits, allow or deny; a caller with an allow naming no fields and no
  field deny is let through to the field checks.
- The policy decides before the operation runs, and so before any
  repository hook.
- The mapping is the later design; this decision stands until it is built.

### Consequences

- Good, because a field rule on an API name can no longer be passed by
  querying the column behind it.
- Bad, because a renamed field can't be filtered or sorted by either
  name, and a column the response leaves out can't be queried at all.
- Bad, because on a route whose schema transforms the record, a caller
  any field rule limits can't filter, search or sort.
- ACCESS-SEC-040 widens to say so and ACCESS-SEC-042 narrows; they are
  accepted here with ACCESS-SEC-039, 041 and 043 to 045.

### Confirmation

ACCESS-SEC-039 to SEC-045, accepted in this record. Their covering tests
are listed in `assurance/manifest.lock.md`.

## Pros and Cons of the Options

### A column to API path mapping from CRUD

- Good, because each name is checked in its own layer, and a renamed field
  stays queryable.
- Bad, because it needs a new CRUD-side port; it is the later design.

### Document it

- Bad, because nothing enforces it, and no test covers it.

### Refuse at startup

- Bad, because it can't see rules a grants provider loads at run time.

## More Information

Decided by Marshall Sorenson on 2026-11-24 and 2026-11-25. Examines
SHARED-DEC-008 for this module: its two layers stand, and this record
decides how the CRUD policy keeps a query on the storage layer from
passing a rule on the API layer.
