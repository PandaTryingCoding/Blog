import { currentUser } from "@clerk/nextjs/server";
import { AdminShell } from "@/components/admin-shell";
import { isAllowedAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!isAllowedAdmin(email)) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20">
        <h1 className="font-serif text-3xl">Not authorized</h1>
        <p className="mt-3 text-muted">
          This CMS is invite-only. If this is your account, add your email to
          ADMIN_EMAIL_ALLOWLIST or enable it in Clerk.
        </p>
      </div>
    );
  }

  return <AdminShell>{children}</AdminShell>;
}
