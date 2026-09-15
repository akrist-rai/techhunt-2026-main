"use server";

import { db } from "@/drizzle";
import { assetTable, questionTable } from "@/drizzle/schema";
import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { asc, eq } from "drizzle-orm";

const MAX_TITLE_LENGTH = 200;
const MAX_QUESTION_LENGTH = 20000;
const MAX_FLAG_LENGTH = 200;
const ASSET_TYPES = ["image", "video", "audio", "zip", "pdf", "srt", "url"] as const;

async function requireAdmin() {
  const payload = await auth();
  if (payload.role !== "admin") {
    throw new Error("Not authorized");
  }
  return payload;
}

// Postgres foreign key violation — thrown when a question is still
// referenced by a user's progress pointer or a recorded submission.
function isForeignKeyViolation(e: unknown) {
  return typeof e === "object" && e !== null && "code" in e && e.code === "23503";
}

function normalizeNullableText(value: string | null | undefined, maxLength: number) {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.length > maxLength ? trimmed.slice(0, maxLength) : trimmed;
}

export type AdminQuestion = Awaited<ReturnType<typeof getAdminQuestions>>[number];

// Ordered by `no` rather than insertion order so the list reads as the
// actual chapter sequence players progress through.
export async function getAdminQuestions() {
  await requireAdmin();
  return db.query.questionTable.findMany({
    orderBy: asc(questionTable.no),
    with: { assets: { orderBy: (a, { asc }) => [asc(a.name)] } },
  });
}

export async function createQuestion(data: {
  no: number;
  title: string;
  question: string | null;
  flag: string | null;
  score: number;
}) {
  try {
    await requireAdmin();

    const no = Number(data.no);
    const score = Number(data.score);
    const title = data.title?.trim();

    if (!Number.isInteger(no) || no < 0) {
      return Errors.Unsuccessful("Chapter number must be a non-negative whole number.");
    }
    if (!title || title.length > MAX_TITLE_LENGTH) {
      return Errors.Unsuccessful("Title must be 1-200 characters.");
    }
    if (!Number.isInteger(score) || score < 0) {
      return Errors.Unsuccessful("Score must be a non-negative whole number.");
    }

    try {
      const [question] = await db
        .insert(questionTable)
        .values({
          no,
          title,
          question: normalizeNullableText(data.question, MAX_QUESTION_LENGTH),
          flag: normalizeNullableText(data.flag, MAX_FLAG_LENGTH),
          score,
        })
        .returning();
      return { message: "Chapter created", error: false, question };
    } catch (e) {
      if (typeof e === "object" && e !== null && "code" in e && e.code === "23505") {
        return Errors.Unsuccessful(`Chapter ${no} already exists.`);
      }
      console.error("Question creation failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

export async function updateQuestion(
  id: string,
  data: { title: string; question: string | null; flag: string | null; score: number },
) {
  try {
    await requireAdmin();

    const score = Number(data.score);
    const title = data.title?.trim();

    if (!title || title.length > MAX_TITLE_LENGTH) {
      return Errors.Unsuccessful("Title must be 1-200 characters.");
    }
    if (!Number.isInteger(score) || score < 0) {
      return Errors.Unsuccessful("Score must be a non-negative whole number.");
    }

    try {
      const [updated] = await db
        .update(questionTable)
        .set({
          title,
          question: normalizeNullableText(data.question, MAX_QUESTION_LENGTH),
          flag: normalizeNullableText(data.flag, MAX_FLAG_LENGTH),
          score,
        })
        .where(eq(questionTable.id, id))
        .returning({ id: questionTable.id });

      if (!updated) return Errors.NotFound("Chapter no longer exists.");
      return { message: "Chapter updated", error: false };
    } catch (e) {
      if (typeof e === "object" && e !== null && "code" in e && e.code === "23505") {
        return Errors.Unsuccessful("That flag is already used by another chapter.");
      }
      console.error("Question update failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

// Deleting a chapter is only safe once nothing points back at it — every
// user starts with `progress` defaulted to chapter 1 and that column is a
// hard foreign key into questionTable.no, so chapter 1 (and any chapter a
// team is actively sitting on, or has submitted for) can never actually be
// removed. Rather than pre-checking that, just let Postgres reject the
// delete and translate the FK violation into a message that explains why.
export async function deleteQuestion(id: string) {
  try {
    await requireAdmin();

    try {
      const deleted = await db.transaction(async (tx) => {
        await tx.delete(assetTable).where(eq(assetTable.question_id, id));
        const [row] = await tx
          .delete(questionTable)
          .where(eq(questionTable.id, id))
          .returning({ id: questionTable.id });
        return row;
      });
      if (!deleted) return Errors.NotFound("Chapter no longer exists.");
      return { message: "Chapter deleted", error: false };
    } catch (e) {
      if (isForeignKeyViolation(e)) {
        return Errors.Unsuccessful(
          "Can't delete a chapter that a team is on or has already solved.",
        );
      }
      console.error("Question deletion failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

export async function addAsset(
  questionId: string,
  data: {
    name: string;
    url: string;
    type: (typeof ASSET_TYPES)[number];
    downloadable: boolean;
  },
) {
  try {
    await requireAdmin();

    const name = data.name?.trim();
    const url = data.url?.trim();

    if (!name || name.length > MAX_TITLE_LENGTH) {
      return Errors.Unsuccessful("Asset name must be 1-200 characters.");
    }
    if (!url) {
      return Errors.Unsuccessful("Asset URL is required.");
    }
    if (!ASSET_TYPES.includes(data.type)) {
      return Errors.Unsuccessful("Invalid asset type.");
    }

    try {
      const [asset] = await db
        .insert(assetTable)
        .values({
          question_id: questionId,
          name,
          url,
          type: data.type,
          downloadable: !!data.downloadable,
        })
        .returning();
      return { message: "Asset added", error: false, asset };
    } catch (e) {
      console.error("Asset creation failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

export async function deleteAsset(assetId: string) {
  try {
    await requireAdmin();

    try {
      await db.delete(assetTable).where(eq(assetTable.id, assetId));
      return { message: "Asset removed", error: false };
    } catch (e) {
      console.error("Asset deletion failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}
