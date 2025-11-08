-- Create blogs table
CREATE TABLE IF NOT EXISTS blogs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create unique index on slug for fast lookups and uniqueness enforcement
CREATE UNIQUE INDEX IF NOT EXISTS blogs_slug_unique_idx ON blogs(slug);

-- Create posts table
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255),
  content TEXT NOT NULL,
  blog_id INTEGER NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_blog
    FOREIGN KEY (blog_id)
    REFERENCES blogs(id)
    ON DELETE CASCADE
);

-- Create index on blog_id for efficient joins and lookups
CREATE INDEX IF NOT EXISTS posts_blog_id_idx ON posts(blog_id);
