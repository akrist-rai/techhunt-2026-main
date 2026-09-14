import { redirect } from "next/navigation";
import { auth } from "@/lib/server/auth";
import AdminUsersClient from "@/components/admin-users-client";

// Server-side role guard, independent of middleware's /admin gating — a
// non-admin hitting this route directly should never even receive the
// admin UI's markup, not just have the nav link hidden client-side (the
// actual mutation was already protected in src/actions/signup.ts, but the
// page itself wasn't).
export default async function AdminUsersPage() {
  const payload = await auth().catch(() => null);

  if (!payload || payload.role !== "admin") {
    redirect("/questions");
  }

  return <AdminUsersClient />;
}
