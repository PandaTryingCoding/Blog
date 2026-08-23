import Link from "next/link";

export default function PublicNotFound() {
  return (
    <div>
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p className="mt-3 text-muted">That post or page is not published here.</p>
      <Link href="/" className="mt-6 inline-block text-accent">
        Back to writing
      </Link>
    </div>
  );
}
