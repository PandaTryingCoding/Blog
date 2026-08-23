import Link from "next/link";
import type { PostListItemDto } from "@/lib/dto";
import { slugify } from "@/lib/site";

export function PostCard({ post }: { post: PostListItemDto }) {
  return (
    <article className="border-b border-border py-8 first:pt-0">
      <p className="text-sm text-muted">
        {post.publishedAtLabel}
        {post.publishedAtLabel ? " · " : ""}
        {post.readTime}
      </p>
      <h2 className="mt-2 font-serif text-3xl leading-tight">
        <Link href={`/posts/${post.slug}`} className="hover:text-accent">
          {post.title}
        </Link>
      </h2>
      <p className="mt-3 text-muted">{post.description}</p>
      {post.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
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
    </article>
  );
}
