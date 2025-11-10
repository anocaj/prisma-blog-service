import type { Pool } from 'pg';
import type { Blog, CreateBlogInput } from '../models/index.js';
import type { BlogRepository } from './BlogRepository.js';
import type { TransactionContext } from '../db/TransactionManager.js';
import { PostgresTransactionManager } from '../db/PostgresTransactionManager.js';

export class PostgresBlogRepository implements BlogRepository {
  constructor(private pool: Pool) {}

  async create(input: CreateBlogInput, ctx?: TransactionContext): Promise<Blog> {
    // Use transaction client if in a transaction, otherwise use pool
    const executor = ctx ? PostgresTransactionManager.getClient(ctx) : this.pool;

    const result = await executor.query(
      `INSERT INTO blogs (name, slug)
       VALUES ($1, $2)
       RETURNING id, name, slug, created_at, updated_at`,
      [input.name, input.slug]
    );

    const row = result.rows[0];
    return this.mapRowToBlog(row);
  }

  async findBySlug(slug: string): Promise<Blog | null> {
    const executor = this.pool;

    const result = await executor.query(
      `SELECT id, name, slug, created_at, updated_at
       FROM blogs
       WHERE slug = $1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return this.mapRowToBlog(result.rows[0]);
  }

  private mapRowToBlog(row: any): Blog {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}