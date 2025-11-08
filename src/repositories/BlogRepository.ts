import type { Blog, CreateBlogInput } from '../models/index.js';
import type { PoolClient } from 'pg';

// Database-agnostic interface for Blog operations
// This abstraction allows swapping database implementations easily
export interface BlogRepository {
  create(input: CreateBlogInput, client?: PoolClient): Promise<Blog>;
  findBySlug(slug: string, client?: PoolClient): Promise<Blog | null>;
}
