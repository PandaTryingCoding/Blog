import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function PublicHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
        <Link href="/" className="group">
          <p className="text-xs uppercase tracking-[0.18em] text-muted">
            Writing
          </p>
          <p className="font-serif text-xl text-foreground group-hover:text-accent">
            {siteConfig.name}
          </p>
        </Link>
        <nav className="flex items-center gap-5 text-sm text-muted">
          <Link href="/" className="hover:text-foreground">
            Posts
          </Link>
          <Link href="/rss.xml" className="hover:text-foreground">
            RSS
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-8 text-sm text-muted">
        <p>© {new Date().getFullYear()} {siteConfig.name}</p>
        <Link href="/admin" className="hover:text-foreground">
          Admin
        </Link>
      </div>
    </footer>
  );
}
