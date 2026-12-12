<!--
The `context` of a ledger decision, in Markdown: copy what follows this comment into the
decision's `context` string (newlines as \n). It is the narrative, not binding: what is
decided is in the decision's `settles` and `answers`. The title is the decision's `title`.
A section the source doesn't cover says "Not recorded in the source".
-->

# <Short title: the problem and the chosen answer>

## Context and Problem Statement

<What forced a decision, in two or three sentences. Name the code or behaviour it is about.>

## Decision Drivers

- <driver>
- <driver>

## Considered Options

- <option 1>
- <option 2>

## Decision Outcome

Chosen option: "<option>", because <justification>.

### Consequences

- Good, because <…>
- Bad, because <…>

### Confirmation

<The claims this decision settles and the covers() tests that confirm they hold, by id; after
acceptance, `pnpm assurance:evidence --update` shows them in assurance/REPORT.md.>

## Pros and Cons of the Options

### <option 1>

- Good, because <…>
- Bad, because <…>

### <option 2>

- Good, because <…>
- Bad, because <…>

## More Information

<Links, related decisions, and where the decision came from (a plan, commit or review).>
