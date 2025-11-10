# Blog Microservice

A simple, scalable blog microservice built with Node.js, TypeScript, Fastify, and PostgreSQL. Designed with clean architecture principles and the Repository Pattern for database abstraction.

## Quick Start

1. Start the PostgreSQL database:
```bash
docker compose up -d
```

2. Create environment file:
```bash
cp .env.example .env
```

3. Build and start the application:
```bash
npm install
npm run build
npm run start
```

The service will be available at `http://localhost:3000`

**Note:** Database schema (tables, indexes) is automatically created on startup using `src/db/init.sql`. The SQL uses `CREATE IF NOT EXISTS` for idempotency, so it's safe to restart the service.

## Testing the Service

### Quick Test Script

Save this as `test.sh` and run with `./test.sh`:

```bash
#!/bin/bash

echo "=== 1. Health Check ==="
curl http://localhost:3000/ping
echo -e "\n\n"

echo "=== 2. Create Blog with Multiple Posts (Requirement #1) ==="
curl -X POST http://localhost:3000/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech Blog",
    "slug": "tech-blog",
    "posts": [
      {"title": "First Post", "content": "This is my first blog post about technology."},
      {"title": "Second Post", "content": "This is my second blog post about programming."},
      {"content": "A post without a title is also valid."}
    ]
  }'
echo -e "\n\n"

echo "=== 3. Create Blog without Posts ==="
curl -X POST http://localhost:3000/blogs \
  -H "Content-Type: application/json" \
  -d '{"name": "Travel Blog", "slug": "travel-blog"}'
echo -e "\n\n"

echo "=== 4. Add Post to Existing Blog (Requirement #2) ==="
curl -X POST http://localhost:3000/blogs/travel-blog/posts \
  -H "Content-Type: application/json" \
  -d '{"title": "My Trip to Paris", "content": "Paris was amazing!"}'
echo -e "\n\n"

echo "=== 5. Query Blog WITHOUT Posts (Requirement #3a) ==="
curl http://localhost:3000/blogs/tech-blog
echo -e "\n\n"

echo "=== 6. Query Blog WITH Posts (Requirement #3b) ==="
curl http://localhost:3000/blogs/tech-blog?include=posts
echo -e "\n\n"
```

### Core Requirements

#### 1. Create Blog with Simultaneous Post Creation

Create a new blog entity while simultaneously creating one or more post entities:

```bash
curl -X POST http://localhost:3000/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech Blog",
    "slug": "tech-blog",
    "posts": [
      {
        "title": "First Post",
        "content": "This is my first blog post about technology."
      },
      {
        "title": "Second Post",
        "content": "This is my second blog post about programming."
      },
      {
        "content": "A post without a title is also valid."
      }
    ]
  }'
```

Response (201 Created):
```json
{
  "id": 1,
  "name": "Tech Blog",
  "slug": "tech-blog",
  "createdAt": "2025-01-08T12:00:00.000Z",
  "updatedAt": "2025-01-08T12:00:00.000Z",
  "posts": [
    {
      "id": 1,
      "title": "First Post",
      "content": "This is my first blog post about technology.",
      "blogId": 1,
      "createdAt": "2025-01-08T12:00:00.000Z",
      "updatedAt": "2025-01-08T12:00:00.000Z"
    }
  ]
}
```

#### 2. Create Post Connected to Existing Blog

Create a new post entity and connect it to an existing blog:

```bash
curl -X POST http://localhost:3000/blogs/tech-blog/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Trip to Paris",
    "content": "Paris was amazing! The Eiffel Tower was breathtaking."
  }'
```

Response (201 Created):
```json
{
  "id": 4,
  "title": "My Trip to Paris",
  "content": "Paris was amazing! The Eiffel Tower was breathtaking.",
  "blogId": 1,
  "createdAt": "2025-01-08T12:00:00.000Z",
  "updatedAt": "2025-01-08T12:00:00.000Z"
}
```

#### 3. Query Blog by Unique Criteria (with Optional Posts)

Query a blog by slug WITHOUT related posts:

```bash
curl http://localhost:3000/blogs/tech-blog
```

Response (200 OK):
```json
{
  "id": 1,
  "name": "Tech Blog",
  "slug": "tech-blog",
  "createdAt": "2025-01-08T12:00:00.000Z",
  "updatedAt": "2025-01-08T12:00:00.000Z"
}
```

Query a blog by slug WITH related posts (client controls whether posts are returned):

```bash
curl http://localhost:3000/blogs/tech-blog?include=posts
```

Response (200 OK):
```json
{
  "id": 1,
  "name": "Tech Blog",
  "slug": "tech-blog",
  "createdAt": "2025-01-08T12:00:00.000Z",
  "updatedAt": "2025-01-08T12:00:00.000Z",
  "posts": [
    {
      "id": 1,
      "title": "First Post",
      "content": "This is my first blog post about technology.",
      "blogId": 1,
      "createdAt": "2025-01-08T12:00:00.000Z",
      "updatedAt": "2025-01-08T12:00:00.000Z"
    }
  ]
}
```

### Error Cases

Duplicate slug (409 Conflict):
```bash
curl -X POST http://localhost:3000/blogs \
  -H "Content-Type: application/json" \
  -d '{"name": "Another Tech Blog", "slug": "tech-blog"}'
```

Non-existent blog (404 Not Found):
```bash
curl -X POST http://localhost:3000/blogs/non-existent/posts \
  -H "Content-Type: application/json" \
  -d '{"content": "This should fail."}'
```

Missing required fields (400 Bad Request):
```bash
curl -X POST http://localhost:3000/blogs \
  -H "Content-Type: application/json" \
  -d '{"name": "Incomplete Blog"}'
```

## API Endpoints

### Create Blog (with optional posts)
```bash
POST /blogs
Content-Type: application/json

{
  "name": "My Tech Blog",
  "slug": "my-tech-blog",
  "posts": [
    {
      "title": "First Post",
      "content": "Hello World!"
    }
  ]
}

Response: 201 Created
```

### Add Post to Existing Blog
```bash
POST /blogs/:slug/posts
Content-Type: application/json

{
  "title": "Another Post",
  "content": "More content here"
}

Response: 201 Created
```

### Get Blog (with optional posts)
```bash
GET /blogs/:slug
GET /blogs/:slug?include=posts

Response: 200 OK
```

## Architecture

```
src/
├── api/           # HTTP routes and handlers
├── services/      # Business logic and orchestration
├── repositories/  # Data access layer (Repository Pattern)
├── models/        # TypeScript types and interfaces
├── db/            # Database connection and schema
└── index.ts       # Application entry point
```

### Key Design Decisions

**Repository Pattern**: Core abstraction that separates business logic from data access, making database swapping straightforward.

**Layered Architecture**: Clear separation of concerns with API -> Services -> Repositories -> Database flow.

**Transaction Support**: Atomic blog+posts creation using PostgreSQL transactions.

## Challenge Questions & Answers

### 1. What were some of the reasons you chose the technology stack that you did?

**Node.js + TypeScript over Go**:

TypeScript provides type safety while keeping the development velocity of JavaScript. The repository pattern and interface abstractions work naturally in TypeScript, making database swapping straightforward (as the CTO mentioned). Go would offer better raw performance, but for a blog service where database queries are the bottleneck, not application code, TypeScript's faster iteration and larger ecosystem outweigh Go's performance edge. Additionally, TypeScript's structural typing makes mocking and testing easier than Go's interface system.

**Fastify over Express**:
- Better performance out of the box (2-3x faster in benchmarks)
- Built-in schema validation support (future enhancement)
- First-class TypeScript support without additional types packages
- Lower memory footprint for a microservice architecture

**PostgreSQL**:
- ACID compliance ensures data integrity for atomic blog+post creation (requirement #1)
- Rich indexing capabilities (unique constraints on slug, foreign keys)
- Mature ecosystem and operational tooling
- Good balance of features for MVP while leaving room to scale

**Repository Pattern**:

The CTO explicitly mentioned future database changes. This pattern provides:
- Clean interfaces (`BlogRepository`, `PostRepository`) that business logic depends on
- Services remain unchanged when swapping databases. Only repository implementations change
- Easy to mock for testing without touching real databases

### 2. What were some of the trade-offs you made when building this application? Why were these acceptable trade-offs?

**Raw SQL vs ORM**:
- Trade-off: More boilerplate code for CRUD operations
- Acceptable because: Explicitly asked by challenge description, better performance, easier to optimize, no ORM learning curve, and more explicit control

**Simple validation vs Schema validation library**:
- Trade-off: Manual validation in handlers instead of using JSON Schema or Zod
- Acceptable because: Keeps dependencies minimal for MVP, requirements are simple, easy to add later

**In-memory connection pool vs Connection pooler (PgBouncer)**:
- Trade-off: Each app instance manages its own connections
- Acceptable because: "Simple without looking to initially serve high levels of traffic" - we can add PgBouncer when scaling

**No caching layer**:
- Trade-off: Every request hits the database
- Acceptable because: Simple queries with proper indexes are fast enough for initial traffic levels. Blog reads by slug use the unique index (O(log n) lookup).

**Limited error context**:
- Trade-off: Generic error messages vs detailed error codes
- Acceptable because: Avoids information leakage, logging captures details for debugging

**Single responsibility for routes**:
- Trade-off: Could add filtering, pagination, sorting on GET /blogs
- Acceptable because: Requirements don't ask for it, easy to add later, keeps initial implementation focused

**No authentication/authorization**:
- Trade-off: Anyone can create, read, or modify blogs and posts
- Acceptable because: Challenge focuses on data modeling and architecture. Authentication is orthogonal and would add complexity without demonstrating the core requirements. Real production would need JWT/OAuth2.

**No pagination on posts**:
- Trade-off: `GET /blogs/:slug?include=posts` returns all posts for a blog in a single response
- Acceptable because: Early-stage blogs typically have <100 posts. Should add cursor-based pagination when blogs exceed 50-100 posts to avoid large payloads.

**No API versioning**:
- Trade-off: Breaking changes would require coordinating all clients simultaneously
- Acceptable because: Internal microservice with controlled clients. Add versioning (/v1/blogs) before opening API to external consumers.

**No migration framework**:
- Trade-off: Schema runs from init.sql on startup instead of versioned migrations
- Acceptable because: Simple for MVP, ensures schema exists with `CREATE IF NOT EXISTS`. Production needs a proper migration tool (node-pg-migrate, Flyway) for versioned schema changes with rollback support and audit trail.

### 3. Given more time, what improvements or optimizations would you want to add? When would you add them?

**Immediate (before production)**:
- Integration tests for the three core endpoints
- Basic CI/CD pipeline (GitHub Actions): run tests on PR, block merge if failing, auto-deploy to staging on merge to main
- Migration framework (node-pg-migrate, Flyway) for versioned schema changes
- Request validation using Fastify's schema validation
- Comprehensive error logging with correlation IDs
- Health check that actually tests database connectivity
- OpenAPI/Swagger documentation

**When traffic increases (100+ RPS)**:
- Proper indexing (on blog_id, author_id, etc.)
- Database connection pooler (PgBouncer) - prevents connection overhead
- Caching (Redis for hot blogs) - reduces DB load drastically
- Response compression
- Read replicas if 
  - sustained traffic > 5,000-10,000 RPS with complex queries
  - Long-running analytical queries that could block writes
  - Geographic distribution (replica in different regions)

**When feature set expands**:
- Pagination for GET /blogs/:slug?include=posts (when posts > 100)
- Full-text search on post content (PostgreSQL's `tsvector`)
- Soft deletes with `deleted_at` column
- Audit logging for blog/post modifications

**When complexity grows**:
- Separate read/write models (CQRS pattern)
- Event sourcing for audit trail
- Background job queue for heavy operations
- API versioning (/v1/blogs)

### 4. What would you need to do to make this application scale to hundreds of thousands of users?

**Application Layer (Horizontal Scaling)**:

The service is already stateless, so scaling horizontally is straightforward. Deploy multiple instances behind a load balancer (ALB, nginx, or cloud provider's load balancer). Start with 3-5 instances and add auto-scaling based on CPU or request count. Each instance can handle hundreds of concurrent requests, so 10 instances could handle 10,000+ RPS depending on query complexity.

**Critical consideration:** Database connections. If each instance maintains 20 connections and you scale to 10 instances, that's 200 connections to PostgreSQL. Most PostgreSQL instances max out at 100-200 connections before performance degrades. You need PgBouncer (connection pooler) between your app instances and database. PgBouncer multiplexes thousands of application connections onto a small pool of database connections (typically 10-50), solving the connection explosion problem.

**Database Layer**:
- Read replicas for GET requests (read-heavy workloads scale horizontally)
- Connection pooler (PgBouncer) to handle 1000s of connections efficiently
- Partitioning the `posts` table by `blog_id` or `created_at` if posts table grows to millions
- Analyze query patterns and add composite indexes

**Caching Strategy**:
- Redis for hot blog data (TTL: 5 minutes)
- Cache invalidation on blog/post updates
- Edge caching (CloudFront/Fastly) for GET requests with cache-control headers

**Application Layer**:
- Stateless application instances (already achieved)
- Auto-scaling based on CPU/memory metrics
- Circuit breakers for database failures
- Rate limiting per client/IP

**Observability**:
- Distributed tracing (OpenTelemetry)
- Metrics: request rate, latency percentiles (p50, p95, p99), error rate
- Database query performance monitoring (pg_stat_statements)
- Alerting on anomalies

**Data Store Optimization**:
- Separate hot data (recent blogs) from cold data (archives)
- Consider time-series optimization for `created_at` queries (making queries like "get blogs from last 7 days" faster)
- Materialized views for complex aggregations

### 5. How would you change the architecture to allow for models that are stored in different databases? E.g. posts are stored in Cassandra and blogs are stored in Postgres.

**The core challenge**: Losing ACID transactions across databases. When you create a blog with posts, you can't atomically commit both anymore. If Postgres succeeds but Cassandra fails, you have an orphaned blog. If Cassandra succeeds but your app crashes before acknowledging, you might retry and create duplicate posts.

**Why the Repository Pattern helps:**

The service layer already depends on `BlogRepository` and `PostRepository` interfaces, not specific implementations. Swapping databases means implementing new repository classes, nothing else changes in the business logic. This is why we chose this pattern upfront - the CTO mentioned database swapping as a future concern.

```typescript
// Service stays exactly the same
class BlogService {
  constructor(
    private blogRepo: BlogRepository,  // interface, not concrete class
    private postRepo: PostRepository   // could be PostgreSQL or Cassandra
  ) {}
}

// Just swap implementations
const blogRepo = new PostgresBlogRepository(pgPool);
const postRepo = new CassandraPostRepository(cassandraClient);  // new implementation
```

**The real problem: distributed transactions**

You can't wrap Postgres and Cassandra in a single transaction. Two approaches:

**1. Saga Pattern (choreographed transactions)**
- Create blog in Postgres first
- Try creating posts in Cassandra
- If posts fail, run compensating action (delete the blog)
- If app crashes mid-operation, you need retry logic with idempotency keys

Pros: Simple, no new infrastructure
Cons: Brief window of inconsistency, compensating logic can fail too, retry complexity

**2. Event-Driven (eventual consistency)**
- Create blog in Postgres, return success
- Emit "blog.created" event to message queue
- Separate worker creates posts in Cassandra asynchronously
- If posts fail, retry with exponential backoff

Pros: Decoupled, easier to scale, natural retry mechanism
Cons: More infrastructure (Kafka/RabbitMQ), eventual consistency (blog exists without posts temporarily), harder to debug

**Which to choose?**
- Saga if: You need immediate consistency and have low traffic (can afford synchronous calls)
- Event-driven if: You need to scale independently, can tolerate eventual consistency, already have message queue infrastructure

For this blog service, I'd start with Saga. It's simpler and the consistency window matters (users expect to see the posts they just created). Move to event-driven only when traffic demands it or when posts become too heavy to create synchronously.

**Data modeling considerations:**

Cassandra requires different thinking than PostgreSQL - you design tables around query patterns (partition keys), not normalization. For posts, you'd use `blog_id` as the partition key so `SELECT * FROM posts WHERE blog_id = ?` is fast. If you need to query posts differently, you'd denormalize into additional tables.

**Operational concerns:**

- **No foreign keys**: Cassandra won't enforce referential integrity. Add application-level validation before creating posts.
- **Monitoring**: Track "blog created but posts failed" as a metric. Alert if failures exceed acceptable threshold.
- **Debugging**: Use correlation IDs to trace requests across both databases.
- **Consistency trade-offs**: Accept that some failures leave partial state (orphaned blogs or missing posts). Add background cleanup jobs if this is unacceptable.

### 6. How would you deploy this architecture in a production-ready way?

**Recommendation: Deploy as a containerized service on Railway or Render with managed PostgreSQL.**

Estimated cost: 5-20Euro/month for low traffic. Setup time: 1-2 hours.

**Why containers instead of serverless?**
This blog service is database-heavy, which means persistent connections matter more than scaling to zero. Serverless (AWS Lambda, Cloud Functions) introduces cold starts (500ms-2s) and makes connection pooling complex. Containers provide predictable latency, simpler local development, and easier debugging.

**Why Railway/Render instead of AWS/GCP directly?**
These platforms handle infrastructure complexity (SSL, health checks, auto-deploy, rollbacks) without requiring DevOps expertise. They include managed PostgreSQL with automated backups. You can migrate to AWS/GCP later if needed, but start simple.

**When this approach doesn't fit:**
- Already standardized on AWS/GCP -> use Cloud Run or ECS Fargate instead
- Compliance requirements (HIPAA, SOC2) -> need dedicated infrastructure
- Multi-region from day one -> go directly to cloud provider with global presence

**Deployment steps:**

1. Connect GitHub repository to Railway/Render
2. Add PostgreSQL database through platform addon
3. Configure environment variables: `DATABASE_URL`, `PORT`, `NODE_ENV=production`
4. Platform auto-detects Dockerfile and deploys on git push
5. Enable 2+ instances for zero-downtime deployments
6. Add `/health` endpoint for platform health checks
7. Set up staging environment (duplicate of production, separate database)
8. Configure error alerting (email or Slack on service crash)

**Database considerations:**
- Daily automated backups (platform default, usually 7-day retention)
- Add connection pooling (PgBouncer) if handling >100 concurrent connections
- Create read-only database user for analytics queries to prevent accidental writes

**Security essentials:**
- Store secrets in platform environment variables (encrypted at rest)
- Never commit `.env` files or credentials to git
- Rotate database passwords quarterly
- Enable two-factor authentication on deployment platform

**Scaling indicators (when to upgrade infrastructure):**

You need to scale when:
- Response time p95 consistently >500ms
- Database CPU >70% for sustained periods (>1 hour)
- Error rate >0.5%
- Deployment takes >5 minutes with rollbacks

**Migration path:**
Railway/Render -> AWS Fargate/ECS/Cloud Run (managed containers) -> Kubernetes (only with 10+ microservices)

Don't prematurely optimize. Most applications never outgrow simple deployment platforms.

