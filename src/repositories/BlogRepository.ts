import type { Blog, CreateBlogInput } from '../models/index.js';
import type { TransactionContext } from '../db/TransactionManager.js';

/**
 * Database-agnostic interface for Blog operations.
 * This abstraction allows swapping database implementations easily.
 *
 * Repository methods accept an optional TransactionContext to participate
 * in transactions without knowing the underlying database implementation.
 */
export interface BlogRepository {
  create(input: CreateBlogInput, ctx?: TransactionContext): Promise<Blog>;
  findBySlug(slug: string): Promise<Blog | null>;
}
