export interface Blog {
  id: number;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogWithPosts extends Blog {
  posts: Post[];
}

export interface CreateBlogInput {
  name: string;
  slug: string;
  posts?: CreatePostInput[];
}

export interface Post {
  id: number;
  title: string | null;
  content: string;
  blogId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePostInput {
  title?: string;
  content: string;
}
