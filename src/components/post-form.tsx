"use client";

import { useState } from "react";
import { slugify } from "@/lib/site";

type PostFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  defaultValues?: {
    title?: string;
    slug?: string;
    description?: string;
    content?: string;
    tags?: string;
    featured?: boolean;
  };
  submitLabel?: string;
  showPublish?: boolean;
};

export function PostForm({
  action,
  defaultValues,
  submitLabel = "Save draft",
  showPublish = true,
}: PostFormProps) {
  const [slug, setSlug] = useState(defaultValues?.slug ?? "");

  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className="mb-1 block text-sm text-muted">Title</span>
        <input
          name="title"
          required
          defaultValue={defaultValues?.title}
          onChange={(event) => {
            if (!defaultValues?.slug) {
              setSlug(slugify(event.target.value));
            }
          }}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">Slug</span>
        <input
          name="slug"
          required
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">Description</span>
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={defaultValues?.description}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">
          Tags (comma-separated)
        </span>
        <input
          name="tags"
          defaultValue={defaultValues?.tags}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="featured"
          defaultChecked={defaultValues?.featured}
        />
        Featured on portfolio home
      </label>
      <label className="block">
        <span className="mb-1 block text-sm text-muted">Content (Markdown)</span>
        <textarea
          name="content"
          required
          rows={18}
          defaultValue={defaultValues?.content}
          className="w-full rounded-lg border border-border bg-surface px-3 py-2 font-mono text-sm"
        />
      </label>
      <div className="flex gap-3">
        <button
          type="submit"
          name="intent"
          value="draft"
          className="rounded-lg bg-foreground px-4 py-2 text-sm text-background"
        >
          {submitLabel}
        </button>
        {showPublish ? (
          <button
            type="submit"
            name="intent"
            value="publish"
            className="rounded-lg border border-border px-4 py-2 text-sm"
          >
            Publish
          </button>
        ) : null}
      </div>
    </form>
  );
}
