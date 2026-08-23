import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/post-card";
import { toPostListItemDto } from "@/lib/dto";
import { getTagBySlug, listPublishedPosts } from "@/lib/posts";

type TagPageProps = {
  params: Promise<{ tag: string }>;
};

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const record = await getTagBySlug(tag);

  if (!record) {
    return { title: "Tag" };
  }

  return {
    title: record.name,
    description: `Posts tagged ${record.name}`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const record = await getTagBySlug(tag);

  if (!record) {
    notFound();
  }

  const { data } = await listPublishedPosts({ limit: 50, tag });

  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-muted">Tag</p>
      <h1 className="mt-2 font-serif text-4xl">{record.name}</h1>
      <div className="mt-10">
        {data.length === 0 ? (
          <p className="text-muted">No published posts with this tag.</p>
        ) : (
          data.map((post) => (
            <PostCard key={post.id} post={toPostListItemDto(post)} />
          ))
        )}
      </div>
    </div>
  );
}
