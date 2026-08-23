import { notFound } from "next/navigation";
import {
  archivePost,
  publishPost,
  unpublishPost,
  updatePost,
} from "@/app/admin/actions";
import { PostForm } from "@/components/post-form";
import { getAdminPost } from "@/lib/posts";

type EditPostPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params;
  const post = await getAdminPost(id);

  if (!post) {
    notFound();
  }

  const update = updatePost.bind(null, post.id);
  const publish = publishPost.bind(null, post.id);
  const unpublish = unpublishPost.bind(null, post.id);
  const archive = archivePost.bind(null, post.id);

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm capitalize text-muted">{post.status}</p>
          <h1 className="mt-1 font-serif text-3xl">Edit post</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {post.status !== "published" ? (
            <form action={publish}>
              <button className="rounded-lg bg-foreground px-3 py-2 text-sm text-background">
                Publish
              </button>
            </form>
          ) : (
            <form action={unpublish}>
              <button className="rounded-lg border border-border px-3 py-2 text-sm">
                Unpublish
              </button>
            </form>
          )}
          {post.status !== "archived" ? (
            <form action={archive}>
              <button className="rounded-lg border border-border px-3 py-2 text-sm">
                Archive
              </button>
            </form>
          ) : null}
        </div>
      </div>
      <div className="mt-8">
        <PostForm
          action={update}
          submitLabel="Save changes"
          showPublish={false}
          defaultValues={{
            title: post.title,
            slug: post.slug,
            description: post.description,
            content: post.content,
            tags: post.tags.map((entry) => entry.tag.name).join(", "),
            featured: post.featured,
          }}
        />
      </div>
    </div>
  );
}
