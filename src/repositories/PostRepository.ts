import type { Post, CreatePostInput } from '../models/index.js';
import type { TransactionContext } from '../db/TransactionManager.js';

/**
 * Database-agnostic interface for Post operations.
 * This abstraction allows swapping database implementations easily.
 *
 * Repository methods accept an optional TransactionContext to participate
 * in transactions without knowing the underlying database implementation.
 */
export interface PostRepository {
  create(blogId: number, input: CreatePostInput, ctx?: TransactionContext): Promise<Post>;
  createMany(blogId: number, inputs: CreatePostInput[], ctx?: TransactionContext): Promise<Post[]>;
  findByBlogId(blogId: number): Promise<Post[]>;
}