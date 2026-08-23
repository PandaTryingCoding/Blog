"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  readingMinutesFrom,
  revalidatePostCaches,
  syncPostTags,
} from "@/lib/posts";
import { parseTagInput, slugify } from "@/lib/site";

function readPostFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const slugValue = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const content = String(formData.get("content") ?? "");
  const featured = formData.get("featured") === "on";
  const tags = parseTagInput(String(formData.get("tags") ?? ""));
  const slug = slugify(slugValue || title);

  if (!title || !description || !content || !slug) {
    throw new Error("Title, slug, description, and content are required.");
  }

  return {
    title,
    slug,
    description,
    content,
    featured,
    tags,
    readingMinutes: readingMinutesFrom(content),
  };
}

export async function createPost(formData: FormData) {
  const { userId } = await requireAdmin();
  const fields = readPostFields(formData);
  const intent = String(formData.get("intent") ?? "draft");

  const post = await prisma.post.create({
    data: {
      title: fields.title,
      slug: fields.slug,
      description: fields.description,
      content: fields.content,
      featured: fields.featured,
      readingMinutes: fields.readingMinutes,
      authorId: userId,
      status: intent === "publish" ? "published" : "draft",
      publishedAt: intent === "publish" ? new Date() : null,
    },
  });

  await syncPostTags(post.id, fields.tags);
  revalidatePostCaches(post.slug);
  redirect(`/admin/posts/${post.id}/edit`);
}

export async function updatePost(id: string, formData: FormData) {
  await requireAdmin();
  const fields = readPostFields(formData);

  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Post not found");
  }

  const post = await prisma.post.update({
    where: { id },
    data: {
      title: fields.title,
      slug: fields.slug,
      description: fields.description,
      content: fields.content,
      featured: fields.featured,
      readingMinutes: fields.readingMinutes,
    },
  });

  await syncPostTags(post.id, fields.tags);
  revalidatePostCaches(post.slug);
  revalidatePath("/admin/posts");
  revalidatePath(`/admin/posts/${id}/edit`);
}

export async function publishPost(id: string) {
  await requireAdmin();

  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Post not found");
  }

  const post = await prisma.post.update({
    where: { id },
    data: {
      status: "published",
      publishedAt: existing.publishedAt ?? new Date(),
    },
  });

  revalidatePostCaches(post.slug);
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
}

export async function unpublishPost(id: string) {
  await requireAdmin();

  const post = await prisma.post.update({
    where: { id },
    data: {
      status: "draft",
    },
  });

  revalidatePostCaches(post.slug);
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
}

export async function archivePost(id: string) {
  await requireAdmin();

  const post = await prisma.post.update({
    where: { id },
    data: { status: "archived" },
  });

  revalidatePostCaches(post.slug);
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  redirect("/admin/posts");
}
