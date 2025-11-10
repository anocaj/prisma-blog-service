import fastify from 'fastify';
import { createPool, initializeDatabase } from './db/index.js';
import { PostgresTransactionManager } from './db/PostgresTransactionManager.js';
import { PostgresBlogRepository, PostgresPostRepository } from './repositories/index.js';
import { BlogService } from './services/index.js';
import { registerBlogRoutes } from './api/index.js';

async function startServer() {
  const server = fastify({
    logger: true,
  });

  try {
    // Initialize database connection
    const pool = createPool();
    await initializeDatabase(pool);

    // Initialize transaction manager
    const txManager = new PostgresTransactionManager(pool);

    // Initialize repositories
    const blogRepository = new PostgresBlogRepository(pool);
    const postRepository = new PostgresPostRepository(pool);

    // Initialize services with transaction manager
    const blogService = new BlogService(txManager, blogRepository, postRepository);

    // Register routes
    registerBlogRoutes(server, blogService);

    // Health check endpoint
    server.get('/ping', async () => {
      return { status: 'ok' };
    });

    // Graceful shutdown
    const signals = ['SIGINT', 'SIGTERM'];
    signals.forEach((signal) => {
      process.on(signal, async () => {
        console.log(`Received ${signal}, closing server...`);
        await server.close();
        await pool.end();
        process.exit(0);
      });
    });

    // Start server
    const port = parseInt(process.env.PORT || '3000');
    const host = process.env.HOST || '0.0.0.0';

    await server.listen({ port, host });
    console.log(`Server listening on ${host}:${port}`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();