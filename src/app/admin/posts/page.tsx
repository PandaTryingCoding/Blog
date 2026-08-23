import Link from "next/link";
import type { PostStatus } from "@prisma/client";
import { formatPublishedLabel } from "@/lib/site";
import { listAdminPosts } from "@/lib/posts";

const statuses: Array<PostStatus | "all"> = [
  "all",
  "draft",
  "published",
  "archived",
];

type AdminPostsPageProps = {
  searchParams: Promise<{ status?: string }>;
};

function isPostStatus(value: string | undefined): value is PostStatus {
  return value === "draft" || value === "published" || value === "archived";
}

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  const { status } = await searchParams;
  const selected = isPostStatus(status) ? status : undefined;
  const posts = await listAdminPosts(selected);

  return (
    <div>
      <div className="flex items-end justify-between">
        <h1 className="font-serif text-3xl">Posts</h1>
        <Link
          href="/admin/posts/new"
          className="rounded-lg bg-foreground px-4 py-2 text-sm text-background"
        >
          New post
        </Link>
      </div>
      <div className="mt-6 flex gap-2">
        {statuses.map((entry) => {
          const href =
            entry === "all" ? "/admin/posts" : `/admin/posts?status=${entry}`;
          const active = entry === "all" ? !selected : selected === entry;
          return (
            <Link
              key={entry}
              href={href}
              className={`rounded-full px-3 py-1 text-sm capitalize ${
                active
                  ? "bg-foreground text-background"
                  : "bg-accent-soft text-accent"
              }`}
            >
              {entry}
            </Link>
          );
        })}
      </div>
      <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface">
        {posts.length === 0 ? (
          <p className="px-4 py-8 text-sm text-muted">No posts in this view.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 font-medium">Featured</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="hover:text-accent"
                    >
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 capitalize">{post.status}</td>
                  <td className="px-4 py-3 text-muted">
                    {formatPublishedLabel(post.publishedAt) || "—"}
                  </td>
                  <td className="px-4 py-3">{post.featured ? "Yes" : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
