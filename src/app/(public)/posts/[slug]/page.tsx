import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { toPostDetailDto, toPostListItemDto } from "@/lib/dto";
import { markdownToHtml } from "@/lib/markdown";
import { getPublishedPostBySlug, getRelatedPosts } from "@/lib/posts";
import { siteConfig, slugify } from "@/lib/site";

export const revalidate = 60;

type PostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return { title: "Not found" };
  }

  const dto = toPostDetailDto(post);

  return {
    title: dto.title,
    description: dto.description,
    openGraph: {
      title: dto.title,
      description: dto.description,
      type: "article",
      url: dto.url,
      siteName: siteConfig.name,
      publishedTime: dto.publishedAt ?? undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: dto.title,
      description: dto.description,
    },
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const dto = toPostDetailDto(post);
  const related = await getRelatedPosts(post.slug, dto.tags);
  const html = markdownToHtml(post.content);

  return (
    <article>
      <p className="text-sm text-muted">
        {dto.publishedAtLabel} · {dto.readTime}
      </p>
      <h1 className="mt-3 font-serif text-4xl leading-tight">{dto.title}</h1>
      <p className="mt-4 text-lg text-muted">{dto.description}</p>
      {dto.tags.length > 0 ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {dto.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/tags/${slugify(tag)}`}
                className="rounded-full bg-accent-soft px-3 py-1 text-xs text-accent"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className="prose prose-blog mt-10 max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="font-serif text-2xl">Related</h2>
          <div className="mt-6">
            {related.map((entry) => (
              <PostCard key={entry.id} post={toPostListItemDto(entry)} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
