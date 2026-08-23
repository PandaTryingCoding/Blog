import { revalidatePath, updateTag } from "next/cache";
import type { PostStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { estimateReadingMinutes, slugify } from "@/lib/site";

export function publishedWhere() {
  return {
    status: "published" as const,
    publishedAt: { lte: new Date() },
  };
}

const postInclude = {
  tags: { include: { tag: true } },
} as const;

export async function listPublishedPosts(options?: {
  limit?: number;
  offset?: number;
  tag?: string;
  featured?: boolean;
}) {
  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 50);
  const offset = Math.max(options?.offset ?? 0, 0);
  const tagSlug = options?.tag ? slugify(options.tag) : undefined;

  const where = {
    ...publishedWhere(),
    ...(options?.featured ? { featured: true } : {}),
    ...(tagSlug
      ? { tags: { some: { tag: { slug: tagSlug } } } }
      : {}),
  };

  const [data, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: postInclude,
      orderBy: { publishedAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.post.count({ where }),
  ]);

  return { data, total, limit, offset };
}

export async function getPublishedPostBySlug(slug: string) {
  return prisma.post.findFirst({
    where: { slug, ...publishedWhere() },
    include: postInclude,
  });
}

export async function getRelatedPosts(slug: string, tagNames: string[], limit = 3) {
  if (tagNames.length === 0) {
    return prisma.post.findMany({
      where: { ...publishedWhere(), slug: { not: slug } },
      include: postInclude,
      orderBy: { publishedAt: "desc" },
      take: limit,
    });
  }

  return prisma.post.findMany({
    where: {
      ...publishedWhere(),
      slug: { not: slug },
      tags: { some: { tag: { name: { in: tagNames } } } },
    },
    include: postInclude,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function listTagsWithCounts() {
  return prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          posts: {
            where: { post: publishedWhere() },
          },
        },
      },
    },
  });
}

export async function getTagBySlug(slug: string) {
  return prisma.tag.findUnique({
    where: { slug },
  });
}

export async function getAdminCounts() {
  const [drafts, published, archived] = await Promise.all([
    prisma.post.count({ where: { status: "draft" } }),
    prisma.post.count({ where: { status: "published" } }),
    prisma.post.count({ where: { status: "archived" } }),
  ]);

  return { drafts, published, archived };
}

export async function listAdminPosts(status?: PostStatus) {
  return prisma.post.findMany({
    where: status ? { status } : undefined,
    include: postInclude,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getAdminPost(id: string) {
  return prisma.post.findUnique({
    where: { id },
    include: postInclude,
  });
}

export async function syncPostTags(postId: string, tagNames: string[]) {
  await prisma.postTag.deleteMany({ where: { postId } });

  for (const name of tagNames) {
    const slug = slugify(name);
    if (!slug) continue;

    const tag = await prisma.tag.upsert({
      where: { slug },
      create: { name, slug },
      update: { name },
    });

    await prisma.postTag.create({
      data: { postId, tagId: tag.id },
    });
  }
}

export function revalidatePostCaches(slug?: string) {
  updateTag("posts");
  revalidatePath("/");
  revalidatePath("/rss.xml");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/posts/${slug}`);
  }
}

export function readingMinutesFrom(content: string) {
  return estimateReadingMinutes(content);
}
