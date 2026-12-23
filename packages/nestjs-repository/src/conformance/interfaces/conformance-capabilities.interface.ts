/**
 * Whether an adapter provides an optional capability. `'refused'` runs the
 * capability's refusal cases, if it has any, instead of its positive ones.
 */
export type ConformanceCapability = 'supported' | 'refused';

/**
 * The optional capabilities an adapter declares. Everything else the suite
 * covers is required.
 */
export interface ConformanceCapabilitiesInterface {
  /**
   * The adapter registers a transaction factory, and every read and write
   * made with a run's `ctx` takes part in the transaction
   * `TransactionScope.run()` opens for it.
   */
  transactions: ConformanceCapability;

  /**
   * The store runs transactions at the same time, each on its own
   * connection, so one can commit while another is open. A store with one
   * connection, whose transactions run one at a time, refuses it. Needs
   * `transactions`.
   */
  concurrentTransactions: ConformanceCapability;

  /**
   * The adapter reports the relations an entity declares, and translates
   * reads that join them, filter on them and sort by them. An adapter that
   * refuses it reports no relations, so the repository refuses every such
   * read.
   */
  relations: ConformanceCapability;

  /**
   * The adapter loads relations an entity declares eager when the entity is
   * registered with `allowEagerRelations`. Needs `relations`.
   */
  eagerResults: ConformanceCapability;

  /**
   * The store enforces `book.authorId` as a reference to an author: it
   * refuses a book naming no author, and the delete of an author a book
   * still names.
   */
  referentialIntegrity: ConformanceCapability;

  /**
   * The store checks `award.authorId` as a reference to an author when a
   * transaction commits, not at the write: a run may write an award naming
   * no author, and its commit is refused. Needs `transactions`.
   */
  deferredReferences: ConformanceCapability;

  /**
   * The adapter supports soft delete: it reports the remove date an entity
   * declares, sets and clears it, and leaves soft-deleted rows out of reads.
   * An adapter that refuses it must refuse at startup an entity that declares
   * a remove date; its harness binds every fixture to an entity whose
   * `removedAt` is an ordinary column, and gives `removableItem`, which the
   * suite asserts is refused.
   */
  softDelete: ConformanceCapability;
}
