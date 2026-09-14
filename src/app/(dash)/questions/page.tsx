import { redirect } from "next/navigation";
import { db } from "@/drizzle";
import { eq } from "drizzle-orm";
import { userTable } from "@/drizzle/schema";
import { auth } from "@/lib/server/auth";

// This used to render a grid of every chapter across all four Acts. Per
// the "show one question at a time, not the whole board" direction, the
// hub itself now just forwards straight to whichever chapter the team is
// currently on — /questions/[no] (see question-no.tsx) is the one place
// a chapter renders, styled as a single OS-window, with a compact chapter
// index for jumping back to already-solved ones.
export default async function Questions() {
  const payload = await auth();
  const user = await db.query.userTable.findFirst({
    where: eq(userTable.id, payload.id),
  });

  const progress = user?.progress || 1;
  redirect(`/questions/${progress}`);
}
