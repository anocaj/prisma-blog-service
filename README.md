# Blog Microservice

A simple, scalable blog microservice built with Node.js, TypeScript, Fastify, and PostgreSQL. Designed with clean architecture principles and the Repository Pattern for database abstraction.

## Quick Start

1. Start the PostgreSQL database:
```bash
docker-compose up -d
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

**Layered Architecture**: Clear separation of concerns with API → Services → Repositories → Database flow.

**Transaction Support**: Atomic blog+posts creation using PostgreSQL transactions.

## Challenge Questions & Answers

### 1. What were some of the reasons you chose the technology stack that you did?

**Node.js + TypeScript**: Type safety reduces runtime errors and improves maintainability. TypeScript's tooling makes refactoring safer, critical when the CTO mentioned future database changes.

**Fastify**: Chosen over Express for:
- Superior performance (async/await native support)
- Schema validation built-in (future enhancement)
- Better TypeScript support out of the box
- Lower overhead for a microservice

**PostgreSQL**:
- ACID compliance ensures data integrity for atomic blog+post creation
- Rich indexing capabilities (unique constraints on slug, foreign keys)
- Mature ecosystem and operational tooling
- Good balance of features for MVP while leaving room to scale

**Raw SQL with pg**: While ORMs provide convenience, raw SQL gives:
- Full control over query optimization
- Easier to spot N+1 queries and performance issues
- Lighter dependency footprint
- Clearer what's happening at the database level (important for the team that will maintain this)

**Repository Pattern**: The CTO explicitly mentioned database swapping. This pattern:
- Provides clean interfaces (`BlogRepository`, `PostRepository`)
- Business logic depends on interfaces, not implementations
- New database = new repository implementation, services unchanged

### 2. What were some of the trade-offs you made when building this application? Why were these acceptable trade-offs?

**Raw SQL vs ORM**:
- Trade-off: More boilerplate code for CRUD operations
- Acceptable because: Better performance, easier to optimize, no ORM learning curve for team, and more explicit control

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

### 3. Given more time, what improvements or optimizations would you want to add? When would you add them?

**Immediate (before production)**:
- Request validation using Fastify's schema validation
- Comprehensive error logging with correlation IDs
- Health check that actually tests database connectivity
- Integration tests for the three endpoints
- OpenAPI/Swagger documentation

**When traffic increases (100+ RPS)**:
- Read replicas for GET requests
- Redis caching for blog lookups (invalidate on update)
- Database connection pooler (PgBouncer)
- Response compression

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

**Horizontal Scaling**:
```
Load Balancer (ALB/nginx)
        ↓
[App1] [App2] [App3] ... [AppN]
        ↓
   PgBouncer (connection pooling)
        ↓
Primary DB ← Replication → Read Replicas
```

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
- Consider time-series optimization for `created_at` queries
- Materialized views for complex aggregations

### 5. How would you change the architecture to allow for models that are stored in different databases? E.g. posts are stored in Cassandra and blogs are stored in Postgres.

The Repository Pattern makes this straightforward:

**Current Structure**:
```typescript
interface BlogRepository {
  create(input: CreateBlogInput): Promise<Blog>;
  findBySlug(slug: string): Promise<Blog | null>;
}

interface PostRepository {
  create(blogId: number, input: CreatePostInput): Promise<Post>;
  findByBlogId(blogId: number): Promise<Post[]>;
}
```

**Implementation Changes**:

1. **Create new repository implementations**:
```typescript
class PostgresBlogRepository implements BlogRepository { /* existing */ }
class CassandraPostRepository implements PostRepository {
  constructor(private cassandraClient: Client) {}

  async create(blogId: number, input: CreatePostInput): Promise<Post> {
    const query = 'INSERT INTO posts (id, blog_id, title, content) VALUES (?, ?, ?, ?)';
    const params = [uuidv4(), blogId, input.title, input.content];
    await this.cassandraClient.execute(query, params);
    // ... return post
  }

  async findByBlogId(blogId: number): Promise<Post[]> {
    // Cassandra optimizes for this query if blog_id is partition key
    const query = 'SELECT * FROM posts WHERE blog_id = ?';
    const result = await this.cassandraClient.execute(query, [blogId]);
    return result.rows.map(this.mapRowToPost);
  }
}
```

2. **Update dependency injection** in `index.ts`:
```typescript
const pgPool = createPostgresPool();
const cassandraClient = createCassandraClient();

const blogRepository = new PostgresBlogRepository(pgPool);
const postRepository = new CassandraPostRepository(cassandraClient);

const blogService = new BlogService(pgPool, blogRepository, postRepository);
```

3. **Handle cross-database transactions**:

The challenge: blogs in Postgres, posts in Cassandra - no distributed transactions.

**Solution: Saga Pattern**
```typescript
async createBlog(input: CreateBlogInput): Promise<BlogWithPosts> {
  // Step 1: Create blog in Postgres
  const blog = await this.blogRepository.create(input);

  try {
    // Step 2: Create posts in Cassandra
    const posts = [];
    if (input.posts) {
      for (const postInput of input.posts) {
        const post = await this.postRepository.create(blog.id, postInput);
        posts.push(post);
      }
    }
    return { ...blog, posts };
  } catch (error) {
    // Compensating transaction: delete blog if posts fail
    await this.compensateCreateBlog(blog.id);
    throw error;
  }
}
```

**Alternative: Event-Driven Architecture**
```typescript
// Emit event after blog creation
eventBus.publish('blog.created', { blogId: blog.id, posts: input.posts });

// Separate service handles post creation
postCreationService.on('blog.created', async (event) => {
  for (const post of event.posts) {
    await cassandraPostRepo.create(event.blogId, post);
  }
});
```

**Data Modeling Considerations**:

Cassandra is optimized for wide rows and partition keys. Schema design:
```sql
CREATE TABLE posts (
  blog_id int,
  post_id uuid,
  created_at timestamp,
  title text,
  content text,
  PRIMARY KEY (blog_id, created_at, post_id)
) WITH CLUSTERING ORDER BY (created_at DESC);
```

This allows efficient `SELECT * FROM posts WHERE blog_id = ?` queries.

**Referential Integrity**:

Without foreign keys (Cassandra doesn't support them):
- Application-level validation before creating posts
- Background job to detect orphaned posts
- Eventual consistency is acceptable (blog might briefly exist without posts)

### 6. How would you deploy this architecture in a production-ready way?

**Container Orchestration (Kubernetes)**:

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: blog-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: blog-service
  template:
    spec:
      containers:
      - name: app
        image: blog-service:v1.2.3
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /ping
            port: 3000
          initialDelaySeconds: 10
        readinessProbe:
          httpGet:
            path: /ping
            port: 3000
          initialDelaySeconds: 5
        env:
        - name: DB_HOST
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: host
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-credentials
              key: password
```

**Database (Managed Service)**:
- AWS RDS PostgreSQL or Google Cloud SQL
- Multi-AZ deployment for high availability
- Automated backups with point-in-time recovery
- Read replicas in different availability zones

**Infrastructure as Code (Terraform)**:
```hcl
resource "aws_rds_cluster" "blog_db" {
  cluster_identifier      = "blog-db-cluster"
  engine                  = "aurora-postgresql"
  engine_version          = "15.3"
  database_name           = "blogdb"
  master_username         = "admin"
  master_password         = var.db_password
  backup_retention_period = 7
  preferred_backup_window = "03:00-04:00"

  enabled_cloudwatch_logs_exports = ["postgresql"]
}

resource "aws_ecs_service" "blog_service" {
  name            = "blog-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = 3

  load_balancer {
    target_group_arn = aws_lb_target_group.app.arn
    container_name   = "blog-service"
    container_port   = 3000
  }
}
```

**CI/CD Pipeline**:
```yaml
# .github/workflows/deploy.yml
- name: Run tests
  run: npm test

- name: Build and push Docker image
  run: |
    docker build -t blog-service:${{ github.sha }} .
    docker push blog-service:${{ github.sha }}

- name: Deploy to staging
  run: kubectl set image deployment/blog-service app=blog-service:${{ github.sha }}

- name: Run smoke tests
  run: npm run test:smoke

- name: Deploy to production (manual approval)
  run: kubectl set image deployment/blog-service app=blog-service:${{ github.sha }} -n production
```

**Security**:
- Secrets in AWS Secrets Manager / HashiCorp Vault
- Network policies to isolate database access
- WAF rules for common attacks (SQL injection, XSS)
- Regular dependency updates (Dependabot)
- Container image scanning (Trivy)

**Monitoring & Alerting**:
- Application metrics: Prometheus + Grafana
- Logs: ELK Stack or CloudWatch Logs
- Distributed tracing: Jaeger or AWS X-Ray
- Alerts: PagerDuty for critical issues
  - Database connection failures
  - Error rate > 1%
  - p99 latency > 500ms

**Rollout Strategy**:
- Blue-green deployments to minimize downtime
- Canary releases (10% → 50% → 100%)
- Automatic rollback if error rate spikes

**Disaster Recovery**:
- Database backups retained for 30 days
- Automated restore testing weekly
- Multi-region failover for critical customers
- Documented runbooks for common incidents

## Development

```bash
# Install dependencies
npm install

# Run locally (requires PostgreSQL)
npm run build
npm start

# Or use Docker
docker compose up
```
