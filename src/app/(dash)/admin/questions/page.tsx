import { redirect } from "next/navigation";
import { auth } from "@/lib/server/auth";
import { getAdminQuestions, getCategories } from "@/actions/adminQuestions";
import AdminQuestionsClient from "@/components/admin-questions-client";

// Same server-side role guard as /admin/users and /admin/uploads — a
// non-admin hitting this route directly should never receive the admin
// UI's markup, and the data fetch below (getAdminQuestions) re-checks the
// role itself independent of this page.
export default async function AdminQuestionsPage() {
  const payload = await auth().catch(() => null);

  if (!payload || payload.role !== "admin") {
    redirect("/questions");
  }

  const [questions, categories] = await Promise.all([
    getAdminQuestions(),
    getCategories(),
  ]);

  return (
    <AdminQuestionsClient initialQuestions={questions} categories={categories} />
  );
}
