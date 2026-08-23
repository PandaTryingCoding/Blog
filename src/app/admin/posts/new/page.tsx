import { PostForm } from "@/components/post-form";
import { createPost } from "@/app/admin/actions";

export default function NewPostPage() {
  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">New post</h1>
      <p className="mt-2 text-muted">
        Drafts stay private. Publish when it is ready for the public site and API.
      </p>
      <div className="mt-8">
        <PostForm action={createPost} />
      </div>
    </div>
  );
}
