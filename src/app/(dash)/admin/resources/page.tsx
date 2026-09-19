import { redirect } from "next/navigation";
import { auth } from "@/lib/server/auth";
import { getAdminResources } from "@/actions/adminResources";
import AdminResourcesClient from "@/components/admin-resources-client";

// Same server-side role guard as /admin/questions, /admin/users and
// /admin/uploads — a non-admin hitting this route directly should never
// receive the admin UI's markup.
export default async function AdminResourcesPage() {
  const payload = await auth().catch(() => null);

  if (!payload || payload.role !== "admin") {
    redirect("/questions");
  }

  const resources = await getAdminResources();

  return <AdminResourcesClient initialResources={resources} />;
}
