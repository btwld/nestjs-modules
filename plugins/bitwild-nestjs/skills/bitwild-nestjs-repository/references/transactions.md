# Transactions and messages

**The repository never starts a transaction** (REPOSITORY-FEAT-002). A call
runs in the one its `ctx` carries, if any, so whether several writes stand or
fall together is your decision.

## In a service

```ts
constructor(private readonly transactions: TransactionScope) {}

place(ctx: PlainLiteralObject, number: string) {
  return this.transactions.run(ctx, async (txCtx) => {
    const order = await this.orders.create({ number }, { ctx: txCtx });
    txCtx.trx.onCommit(() => this.mailer.orderPlaced(order.id));
    return order;
  });
}
```

`TransactionScope` is injectable everywhere. Every call given the run's `ctx`
joins its transaction (REPOSITORY-FEAT-026).

- **Pass `txCtx` to every call inside, and await them all.** A `txCtx` used
  after its run ended throws `TRANSACTION_CLOSED_ERROR` (REPOSITORY-INV-012).
- **`onCommit` runs once, after the commit; `onRollback` once, after a
  rollback** (REPOSITORY-INV-018). An error thrown in either is only logged.
- **The error you get is the one your operation threw,** even if the rollback
  fails after it (REPOSITORY-INV-019).
- **A startup warning, "No transaction factory is registered",** means runs open
  no transaction: writes made before a throw stay (REPOSITORY-FEAT-004). The
  adapters for TypeORM and Drizzle register one.
- **A run uses the database's default isolation level,** and has no option for
  another.

## On a route

`@Transactional()` on a controller or handler wraps the request, and `ctx` then
carries the transaction. `@Transactional(false)` opts one handler out. A
handler's own settings replace its controller's, they don't add to them:
repeat `readOnly: true` where it should still hold (REPOSITORY-FEAT-003).

## Read-only

`runReadOnly(ctx, ...)` or `@Transactional({ readOnly: true })`. A repository
write with its `ctx` is refused (REPOSITORY-SEC-081), and the transaction always
rolls back, so `onCommit` never runs (REPOSITORY-INV-017). Without `readOnly`,
a successful run commits (REPOSITORY-OPT-023).

## Timeouts

A run times out after 30 seconds (REPOSITORY-OPT-010). Change it with `timeout`
on the run or decorator, or `defaultTimeout` in `forRoot`, which applies where
no `timeout` is given (REPOSITORY-OPT-024).

- It rejects with `TRANSACTION_TIMEOUT_ERROR` (REPOSITORY-INV-016), and none
  of its writes are kept. **Retry on a new `ctx`:** the old one stays with the
  failed run until its work returns.
- Hand `txCtx.trx.signal` to slow outside work, such as
  `fetch(url, { signal })`. It aborts when the run fails or times out. Nothing
  else stops that work.

## Runs inside runs

A run on a `ctx` that already has one joins it: one transaction, which ends
when the last of them does (REPOSITORY-INV-009). So:

- **If either fails, both roll back, even if you catch the error.** The one
  that succeeded rejects with `TRANSACTION_SCOPE_FAILED_ERROR`, holding the
  other's error in `context.originalError` (REPOSITORY-INV-010).
- **After an inner run fails, or the database ends the transaction, further
  calls throw `TRANSACTION_DOOMED_ERROR`** (REPOSITORY-INV-011). Postgres ends
  it on any failed statement, such as a repeated unique value; others on a
  deadlock. A refusal the repository makes by its own checks, such as a 403 or
  404, leaves the run usable if you catch it.
- **An inner run can't change `readOnly`.** One that asks for the other setting
  throws `TRANSACTION_READ_ONLY_CONFLICT_ERROR`; one that says nothing joins
  (REPOSITORY-INV-015).

## When the database refuses the commit

- A commit can fail, such as on a reference checked only then. The run rejects
  with `TRANSACTION_COMMIT_REFUSED_ERROR`, with the database's code in
  `context` (REPOSITORY-INV-013).
- **Two datasources in one run commit one after the other.** If the second
  fails, the first stays committed, and the run rejects with
  `TRANSACTION_HEURISTIC_COMMIT_ERROR` (REPOSITORY-INV-014). Someone has to
  repair that by hand, so keep what must agree on one datasource.
- **SQLite runs one transaction at a time.** A second one waits for the first
  to end (REPOSITORY-INV-020), and the wait counts against its timeout.

## Messages that must not be lost

`onCommit` runs in memory: if the process stops right after the commit, the
email is never sent. When that matters, store the message in the same
transaction. TypeORM on Postgres, MySQL or MariaDB only.

`DurableMessagingModule.forRoot`, from
`@bitwild/nestjs-repository/optional/outbox`, sets up `@nestjs/outbox` on one
registration's datasource (REPOSITORY-FEAT-006). Its `key` is an entity's
`forRoot` key, its `driver` comes from the adapter package's own
`optional/outbox`, and its `outbox` options go to `OutboxModule`, which uses its
own defaults without them (REPOSITORY-OPT-027). "Durable Messaging" in the
README has the code.

- **`durable.publish(txCtx, messages)`** stores them with your writes: both are
  kept (REPOSITORY-INV-023) or neither is (REPOSITORY-INV-025). They are sent
  after the commit only (REPOSITORY-INV-026).
- **`durable.once(txCtx, consumer, messageId, work)`** runs a delivery's work
  once. A second delivery of the message returns `{ duplicate: true }`
  (REPOSITORY-INV-028). Set `inbox: false` on the handler, since `once` already
  records the delivery. A handler without `once` must be safe to run twice.
- **Both need a run.** Outside one they throw, and do nothing
  (REPOSITORY-INV-024).
- **If either fails, the run fails,** even if you catch the error
  (REPOSITORY-INV-027).
- **Startup fails** if no repository has that `key` (REPOSITORY-INV-030), if
  its database can't hold the messages (REPOSITORY-INV-029), or if the module is
  set up twice (REPOSITORY-INV-031).

<!-- reviewed: REPOSITORY-DEC-085 -->
<!-- explains: REPOSITORY-FEAT-002, REPOSITORY-FEAT-003, REPOSITORY-FEAT-004,
     REPOSITORY-FEAT-006, REPOSITORY-FEAT-026, REPOSITORY-INV-009,
     REPOSITORY-INV-010, REPOSITORY-INV-011, REPOSITORY-INV-012,
     REPOSITORY-INV-013, REPOSITORY-INV-014, REPOSITORY-INV-015,
     REPOSITORY-INV-016, REPOSITORY-INV-017, REPOSITORY-INV-018,
     REPOSITORY-INV-019, REPOSITORY-INV-020, REPOSITORY-INV-023,
     REPOSITORY-INV-024, REPOSITORY-INV-025, REPOSITORY-INV-026,
     REPOSITORY-INV-027, REPOSITORY-INV-028, REPOSITORY-INV-029,
     REPOSITORY-INV-030, REPOSITORY-INV-031, REPOSITORY-OPT-010,
     REPOSITORY-OPT-023, REPOSITORY-OPT-024, REPOSITORY-OPT-027,
     REPOSITORY-SEC-081 -->
