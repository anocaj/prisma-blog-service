import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import type { BlogService } from '../services/index.js';
import type { CreateBlogInput, CreatePostInput } from '../models/index.js';

interface CreateBlogBody {
  name: string;
  slug: string;
  posts?: CreatePostInput[];
}

interface CreatePostBody {
  title?: string;
  content: string;
}

interface GetBlogQuery {
  include?: string;
}

export function registerBlogRoutes(server: FastifyInstance, blogService: BlogService) {
  // POST /blogs - Create blog with optional posts
  server.post<{ Body: CreateBlogBody }>('/blogs', async (request: FastifyRequest<{ Body: CreateBlogBody }>, reply: FastifyReply) => {
    try {
      const { name, slug, posts } = request.body;

      // Validation
      if (!name || !slug) {
        return reply.status(400).send({
          error: 'Validation Error',
          message: 'name and slug are required fields',
        });
      }

      if (posts) {
        for (const post of posts) {
          if (!post.content) {
            return reply.status(400).send({
              error: 'Validation Error',
              message: 'All posts must have content',
            });
          }
        }
      }

      const createInput: CreateBlogInput = { name, slug };
      if (posts !== undefined) {
        createInput.posts = posts;
      }
      const blog = await blogService.createBlog(createInput);
      return reply.status(201).send(blog);
    } catch (error: any) {
      // Handle unique constraint violation (duplicate slug)
      if (error.code === '23505') {
        return reply.status(409).send({
          error: 'Conflict',
          message: `Blog with slug '${request.body.slug}' already exists`,
        });
      }

      console.error('Error creating blog:', error);
      return reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Failed to create blog',
      });
    }
  });

  // POST /blogs/:slug/posts - Add post to existing blog
  server.post<{ Params: { slug: string }; Body: CreatePostBody }>(
    '/blogs/:slug/posts',
    async (request: FastifyRequest<{ Params: { slug: string }; Body: CreatePostBody }>, reply: FastifyReply) => {
      try {
        const { slug } = request.params;
        const { title, content } = request.body;

        // Validation
        if (!content) {
          return reply.status(400).send({
            error: 'Validation Error',
            message: 'content is required',
          });
        }

        const postInput: CreatePostInput = { content };
        if (title !== undefined) {
          postInput.title = title;
        }
        const post = await blogService.createPost(slug, postInput);

        if (!post) {
          return reply.status(404).send({
            error: 'Not Found',
            message: `Blog with slug '${slug}' not found`,
          });
        }

        return reply.status(201).send(post);
      } catch (error: any) {
        console.error('Error creating post:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to create post',
        });
      }
    }
  );

  // GET /blogs/:slug?include=posts - Get blog by slug with optional posts
  server.get<{ Params: { slug: string }; Querystring: GetBlogQuery }>(
    '/blogs/:slug',
    async (request: FastifyRequest<{ Params: { slug: string }; Querystring: GetBlogQuery }>, reply: FastifyReply) => {
      try {
        const { slug } = request.params;
        const { include } = request.query;

        const includePosts = include === 'posts';
        const blog = await blogService.getBlogBySlug(slug, includePosts);

        if (!blog) {
          return reply.status(404).send({
            error: 'Not Found',
            message: `Blog with slug '${slug}' not found`,
          });
        }

        return reply.status(200).send(blog);
      } catch (error: any) {
        console.error('Error fetching blog:', error);
        return reply.status(500).send({
          error: 'Internal Server Error',
          message: 'Failed to fetch blog',
        });
      }
    }
  );
}