import { auth, currentUser } from "@clerk/nextjs/server";

export function isAllowedAdmin(email: string | undefined | null) {
  const list =
    process.env.ADMIN_EMAIL_ALLOWLIST?.split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean) ?? [];

  if (list.length === 0) {
    return Boolean(email);
  }

  return email ? list.includes(email.toLowerCase()) : false;
}

export async function requireAdmin() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  if (!isAllowedAdmin(email)) {
    throw new Error("Forbidden");
  }

  return { userId, email };
}
