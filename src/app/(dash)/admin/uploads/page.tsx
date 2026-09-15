import { redirect } from "next/navigation";
import { auth } from "@/lib/server/auth";
import AdminUploadsClient from "@/components/admin-uploads-client";

// Same server-side role guard as /admin/users — a non-admin hitting this
// route directly should never receive the admin UI's markup.
export default async function AdminUploadsPage() {
  const payload = await auth().catch(() => null);

  if (!payload || payload.role !== "admin") {
    redirect("/questions");
  }

  return <AdminUploadsClient />;
}
