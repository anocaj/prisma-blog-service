import type { Post, CreatePostInput } from '../models/index.js';
import type { PoolClient } from 'pg';

// Database-agnostic interface for Post operations
// This abstraction allows swapping database implementations easily
export interface PostRepository {
  create(blogId: number, input: CreatePostInput, client?: PoolClient): Promise<Post>;
  createMany(blogId: number, inputs: CreatePostInput[], client?: PoolClient): Promise<Post[]>;
  findByBlogId(blogId: number, client?: PoolClient): Promise<Post[]>;
}