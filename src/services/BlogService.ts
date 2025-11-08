import type { Pool } from 'pg';
import type { BlogRepository, PostRepository } from '../repositories/index.js';
import type { Blog, BlogWithPosts, CreateBlogInput, CreatePostInput } from '../models/index.js';

export class BlogService {
  constructor(
    private pool: Pool,
    private blogRepository: BlogRepository,
    private postRepository: PostRepository
  ) {}

  // Create blog with optional posts in a single atomic transaction
  async createBlog(input: CreateBlogInput): Promise<BlogWithPosts> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');

      // Create the blog
      const blog = await this.blogRepository.create(input, client);

      // Create posts if provided
      let posts: any[] = [];
      if (input.posts && input.posts.length > 0) {
        posts = await this.postRepository.createMany(blog.id, input.posts, client);
      }

      await client.query('COMMIT');

      return {
        ...blog,
        posts,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Add a post to an existing blog
  async createPost(slug: string, input: CreatePostInput): Promise<any> {
    const blog = await this.blogRepository.findBySlug(slug);

    if (!blog) {
      return null;
    }

    return this.postRepository.create(blog.id, input);
  }

  // Get blog by slug with optional posts
  async getBlogBySlug(slug: string, includePosts: boolean = false): Promise<Blog | BlogWithPosts | null> {
    const blog = await this.blogRepository.findBySlug(slug);

    if (!blog) {
      return null;
    }

    if (!includePosts) {
      return blog;
    }

    const posts = await this.postRepository.findByBlogId(blog.id);

    return {
      ...blog,
      posts,
    };
  }
}