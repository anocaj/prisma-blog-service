/**
 * TransactionManager provides a database-agnostic way to execute operations
 * within a transaction. Each database implementation (PostgreSQL, MongoDB, etc.)
 * provides its own TransactionManager implementation.
 */
export interface TransactionManager {
  /**
   * Executes the given work function within a transaction.
   * If the work function succeeds, the transaction is committed.
   * If the work function throws an error, the transaction is rolled back.
   *
   * @param work - A function that performs database operations within the transaction
   * @returns The result of the work function
   */
  executeInTransaction<T>(work: (ctx: TransactionContext) => Promise<T>): Promise<T>;
}

/**
 * TransactionContext is an opaque type that represents an active transaction.
 * Each database implementation stores its own transaction handle internally.
 *
 * This abstraction allows repository methods to participate in transactions
 * without knowing the underlying database implementation.
 */
export interface TransactionContext {
  // Phantom type for type safety - prevents mixing different transaction types
  readonly _brand: 'TransactionContext';
}
