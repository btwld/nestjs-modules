/**
 * Options for the `@Transactional` decorator
 */
export interface TransactionalOptions {
  /**
   * If true, the scope is read-only: a repository write in it throws
   * `ReadOnlyScopeWriteException`, and its transactions always roll back.
   * Defaults to false.
   */
  readOnly?: boolean;

  /**
   * Transaction timeout in milliseconds.
   * Defaults to the module's `defaultTimeout`.
   */
  timeout?: number;
}
