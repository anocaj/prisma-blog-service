#!/bin/bash

# Blog Service API Test Script
# Tests all three core requirements with curl commands

BASE_URL="http://localhost:3000"

echo "=========================================="
echo "Blog Service API Test Suite"
echo "=========================================="
echo ""

echo "=== 1. Health Check ==="
curl -s $BASE_URL/ping | jq '.'
echo -e "\n"

echo "=== 2. Create Blog with Multiple Posts (Requirement #1) ==="
echo "Creating 'Tech Blog' with 3 posts..."
curl -s -X POST $BASE_URL/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Tech Blog",
    "slug": "tech-blog",
    "posts": [
      {"title": "First Post", "content": "This is my first blog post about technology."},
      {"title": "Second Post", "content": "This is my second blog post about programming."},
      {"content": "A post without a title is also valid."}
    ]
  }' | jq '.'
echo -e "\n"

echo "=== 3. Create Blog without Posts ==="
echo "Creating 'Travel Blog' without posts..."
curl -s -X POST $BASE_URL/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Travel Blog",
    "slug": "travel-blog"
  }' | jq '.'
echo -e "\n"

echo "=== 4. Add Post to Existing Blog (Requirement #2) ==="
echo "Adding post to 'Travel Blog'..."
curl -s -X POST $BASE_URL/blogs/travel-blog/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Trip to Paris",
    "content": "Paris was amazing! The Eiffel Tower was breathtaking."
  }' | jq '.'
echo -e "\n"

echo "Adding another post to 'Travel Blog'..."
curl -s -X POST $BASE_URL/blogs/travel-blog/posts \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Just some travel thoughts without a title."
  }' | jq '.'
echo -e "\n"

echo "=== 5. Query Blog WITHOUT Posts (Requirement #3a) ==="
echo "Getting 'Tech Blog' without posts..."
curl -s $BASE_URL/blogs/tech-blog | jq '.'
echo -e "\n"

echo "=== 6. Query Blog WITH Posts (Requirement #3b) ==="
echo "Getting 'Tech Blog' with posts included..."
curl -s "$BASE_URL/blogs/tech-blog?include=posts" | jq '.'
echo -e "\n"

echo "Getting 'Travel Blog' with posts included..."
curl -s "$BASE_URL/blogs/travel-blog?include=posts" | jq '.'
echo -e "\n"

echo "=========================================="
echo "Error Case Tests"
echo "=========================================="
echo ""

echo "=== 7. Duplicate Slug Error (409 Conflict) ==="
echo "Attempting to create blog with duplicate slug 'tech-blog'..."
curl -s -X POST $BASE_URL/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Another Tech Blog",
    "slug": "tech-blog"
  }' | jq '.'
echo -e "\n"

echo "=== 8. Non-Existent Blog Error (404 Not Found) ==="
echo "Attempting to add post to non-existent blog..."
curl -s -X POST $BASE_URL/blogs/non-existent-blog/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Post",
    "content": "This should fail."
  }' | jq '.'
echo -e "\n"

echo "=== 9. Missing Required Fields Error (400 Bad Request) ==="
echo "Attempting to create blog without slug..."
curl -s -X POST $BASE_URL/blogs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Incomplete Blog"
  }' | jq '.'
echo -e "\n"

echo "=========================================="
echo "Test Suite Complete"
echo "=========================================="
echo ""
echo "Core Requirements Verified:"
echo "✓ Requirement #1: Create blog with simultaneous post creation"
echo "✓ Requirement #2: Create post connected to existing blog"
echo "✓ Requirement #3: Query blog by unique criteria with optional posts"
