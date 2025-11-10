import type { Pool, PoolClient } from 'pg';
import type { TransactionManager, TransactionContext } from './TransactionManager.js';

/**
 * PostgreSQL-specific implementation of TransactionContext.
 * Stores the PostgreSQL PoolClient for use within the transaction.
 */
class PostgresTransactionContext implements TransactionContext {
  readonly _brand: 'TransactionContext' = 'TransactionContext';

  constructor(public readonly client: PoolClient) {}
}

/**
 * PostgreSQL implementation of TransactionManager.
 * Manages transaction lifecycle using PostgreSQL's BEGIN/COMMIT/ROLLBACK.
 */
export class PostgresTransactionManager implements TransactionManager {
  constructor(private pool: Pool) {}

  async executeInTransaction<T>(
    work: (ctx: TransactionContext) => Promise<T>
  ): Promise<T> {
    const client = await this.pool.connect();
    const ctx = new PostgresTransactionContext(client);

    try {
      await client.query('BEGIN');
      const result = await work(ctx);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Helper method to extract PostgreSQL client from TransactionContext.
   * Used by PostgreSQL repository implementations.
   */
  static getClient(ctx: TransactionContext): PoolClient {
    if (ctx instanceof PostgresTransactionContext) {
      return ctx.client;
    }
    throw new Error('Invalid transaction context for PostgreSQL');
  }
}
