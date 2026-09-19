"use server";

import { db } from "@/drizzle";
import { resourceTable } from "@/drizzle/schema";
import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { asc, eq } from "drizzle-orm";

const MAX_NAME_LENGTH = 200;
const MAX_HREF_LENGTH = 2000;
const RESOURCE_KINDS = [
  "briefing",
  "image",
  "archive",
  "document",
  "link",
] as const;

async function requireAdmin() {
  const payload = await auth();
  if (payload.role !== "admin") {
    throw new Error("Not authorized");
  }
  return payload;
}

// Player-facing list — the /resources page renders straight from this,
// same pattern as questions/page.tsx querying questionTable directly.
export async function getResources() {
  return db.query.resourceTable.findMany({
    orderBy: asc(resourceTable.created_at),
  });
}

export async function getAdminResources() {
  await requireAdmin();
  return getResources();
}

export async function createResource(data: {
  name: string;
  href: string;
  kind: (typeof RESOURCE_KINDS)[number];
}) {
  try {
    await requireAdmin();

    const name = data.name?.trim();
    const href = data.href?.trim();

    if (!name || name.length > MAX_NAME_LENGTH) {
      return Errors.Unsuccessful("Name must be 1-200 characters.");
    }
    if (!href || href.length > MAX_HREF_LENGTH) {
      return Errors.Unsuccessful("A URL is required.");
    }
    if (!RESOURCE_KINDS.includes(data.kind)) {
      return Errors.Unsuccessful("Invalid resource kind.");
    }

    try {
      const [resource] = await db
        .insert(resourceTable)
        .values({ name, href, kind: data.kind })
        .returning();
      return { message: "Resource added", error: false, resource };
    } catch (e) {
      console.error("Resource creation failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

export async function deleteResource(id: string) {
  try {
    await requireAdmin();

    try {
      await db.delete(resourceTable).where(eq(resourceTable.id, id));
      return { message: "Resource removed", error: false };
    } catch (e) {
      console.error("Resource deletion failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}
