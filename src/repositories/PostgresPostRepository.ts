import type { Pool } from 'pg';
import type { Post, CreatePostInput } from '../models/index.js';
import type { PostRepository } from './PostRepository.js';
import type { TransactionContext } from '../db/TransactionManager.js';
import { PostgresTransactionManager } from '../db/PostgresTransactionManager.js';

export class PostgresPostRepository implements PostRepository {
  constructor(private pool: Pool) {}

  async create(blogId: number, input: CreatePostInput, ctx?: TransactionContext): Promise<Post> {
    const executor = ctx ? PostgresTransactionManager.getClient(ctx) : this.pool;

    const result = await executor.query(
      `INSERT INTO posts (title, content, blog_id)
       VALUES ($1, $2, $3)
       RETURNING id, title, content, blog_id, created_at, updated_at`,
      [input.title || null, input.content, blogId]
    );

    const row = result.rows[0];
    return this.mapRowToPost(row);
  }

  async createMany(blogId: number, inputs: CreatePostInput[], ctx?: TransactionContext): Promise<Post[]> {
    const executor = ctx ? PostgresTransactionManager.getClient(ctx) : this.pool;

    if (inputs.length === 0) {
      return [];
    }

    // Build parameterized query for bulk insert
    const values: any[] = [];
    const valueStrings: string[] = [];

    inputs.forEach((input, index) => {
      const offset = index * 3;
      valueStrings.push(`($${offset + 1}, $${offset + 2}, $${offset + 3})`);
      values.push(input.title || null, input.content, blogId);
    });

    const result = await executor.query(
      `INSERT INTO posts (title, content, blog_id)
       VALUES ${valueStrings.join(', ')}
       RETURNING id, title, content, blog_id, created_at, updated_at`,
      values
    );

    return result.rows.map(row => this.mapRowToPost(row));
  }

  async findByBlogId(blogId: number): Promise<Post[]> {
    const executor = this.pool;

    const result = await executor.query(
      `SELECT id, title, content, blog_id, created_at, updated_at
       FROM posts
       WHERE blog_id = $1
       ORDER BY created_at DESC`,
      [blogId]
    );

    return result.rows.map(row => this.mapRowToPost(row));
  }

  private mapRowToPost(row: any): Post {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      blogId: row.blog_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}