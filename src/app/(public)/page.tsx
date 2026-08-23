import { PostCard } from "@/components/post-card";
import { toPostListItemDto } from "@/lib/dto";
import { listPublishedPosts, listTagsWithCounts } from "@/lib/posts";
import { siteConfig } from "@/lib/site";
import Link from "next/link";

type HomePageProps = {
  searchParams: Promise<{ tag?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { tag } = await searchParams;
  const [{ data }, tags] = await Promise.all([
    listPublishedPosts({ limit: 50, tag }),
    listTagsWithCounts(),
  ]);

  return (
    <div>
      <p className="text-sm uppercase tracking-[0.18em] text-muted">
        {siteConfig.name}
      </p>
      <h1 className="mt-2 font-serif text-4xl">Notes on building software</h1>
      <p className="mt-4 max-w-xl text-muted">{siteConfig.description}</p>

      {tags.length > 0 ? (
        <ul className="mt-8 flex flex-wrap gap-2">
          <li>
            <Link
              href="/"
              className={`rounded-full px-3 py-1 text-xs ${
                !tag ? "bg-foreground text-background" : "bg-accent-soft text-accent"
              }`}
            >
              All
            </Link>
          </li>
          {tags.map((entry) => (
            <li key={entry.id}>
              <Link
                href={`/?tag=${entry.slug}`}
                className={`rounded-full px-3 py-1 text-xs ${
                  tag === entry.slug
                    ? "bg-foreground text-background"
                    : "bg-accent-soft text-accent"
                }`}
              >
                {entry.name}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-10">
        {data.length === 0 ? (
          <p className="text-muted">No published posts yet.</p>
        ) : (
          data.map((post) => (
            <PostCard key={post.id} post={toPostListItemDto(post)} />
          ))
        )}
      </div>
    </div>
  );
}
