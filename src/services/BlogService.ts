import type { BlogRepository, PostRepository } from '../repositories/index.js';
import type { Blog, BlogWithPosts, CreateBlogInput, CreatePostInput } from '../models/index.js';
import type { TransactionManager } from '../db/TransactionManager.js';

export class BlogService {
  constructor(
    private txManager: TransactionManager,
    private blogRepository: BlogRepository,
    private postRepository: PostRepository
  ) {}

  /**
   * Create blog with optional posts in a single atomic transaction.
   * If any operation fails, the entire transaction is rolled back.
   */
  async createBlog(input: CreateBlogInput): Promise<BlogWithPosts> {
    return this.txManager.executeInTransaction(async (ctx) => {
      // Create the blog within the transaction
      const blog = await this.blogRepository.create(input, ctx);

      // Create posts if provided, all within the same transaction
      let posts: any[] = [];
      if (input.posts && input.posts.length > 0) {
        posts = await this.postRepository.createMany(blog.id, input.posts, ctx);
      }

      return {
        ...blog,
        posts,
      };
    });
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