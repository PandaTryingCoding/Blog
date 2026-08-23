import Link from "next/link";
import { getAdminCounts } from "@/lib/posts";

export default async function AdminDashboardPage() {
  const counts = await getAdminCounts();

  const cards = [
    { label: "Drafts", value: counts.drafts, href: "/admin/posts?status=draft" },
    {
      label: "Published",
      value: counts.published,
      href: "/admin/posts?status=published",
    },
    {
      label: "Archived",
      value: counts.archived,
      href: "/admin/posts?status=archived",
    },
  ];

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-serif text-3xl">Dashboard</h1>
          <p className="mt-2 text-muted">Write, publish, and feature posts.</p>
        </div>
        <Link
          href="/admin/posts/new"
          className="rounded-lg bg-foreground px-4 py-2 text-sm text-background"
        >
          New post
        </Link>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-border bg-surface p-5 hover:border-accent"
          >
            <p className="text-sm text-muted">{card.label}</p>
            <p className="mt-2 font-serif text-4xl">{card.value}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
