import type { Post, Tag } from "@prisma/client";
import {
  formatPublishedLabel,
  formatReadTime,
  postUrl,
} from "@/lib/site";
import { markdownToHtml, markdownToParagraphs } from "@/lib/markdown";

export type PostWithTags = Post & {
  tags: { tag: Tag }[];
};

export type PostListItemDto = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string | null;
  publishedAtLabel: string;
  tags: string[];
  readTime: string;
  coverImageUrl: string | null;
  featured: boolean;
  url: string;
};

export type PostDetailDto = PostListItemDto & {
  contentHtml: string;
  contentMarkdown: string;
  contentParagraphs: string[];
};

function tagNames(post: PostWithTags) {
  return post.tags.map((entry) => entry.tag.name);
}

export function toPostListItemDto(post: PostWithTags): PostListItemDto {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    publishedAt: post.publishedAt?.toISOString() ?? null,
    publishedAtLabel: formatPublishedLabel(post.publishedAt),
    tags: tagNames(post),
    readTime: formatReadTime(post.readingMinutes),
    coverImageUrl: post.coverImageUrl,
    featured: post.featured,
    url: postUrl(post.slug),
  };
}

export function toPostDetailDto(post: PostWithTags): PostDetailDto {
  return {
    ...toPostListItemDto(post),
    contentHtml: markdownToHtml(post.content),
    contentMarkdown: post.content,
    contentParagraphs: markdownToParagraphs(post.content),
  };
}
