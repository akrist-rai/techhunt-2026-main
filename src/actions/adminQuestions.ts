"use server";

import { db } from "@/drizzle";
import {
  assetTable,
  categoryTable,
  questionCategoryTable,
  questionTable,
} from "@/drizzle/schema";
import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import { asc, eq } from "drizzle-orm";

const MAX_TITLE_LENGTH = 200;
const MAX_QUESTION_LENGTH = 20000;
const MAX_FLAG_LENGTH = 200;
const MAX_SLUG_LENGTH = 100;
const ASSET_TYPES = ["image", "video", "audio", "zip", "pdf", "srt", "url"] as const;
const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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
    with: {
      assets: { orderBy: (a, { asc }) => [asc(a.name)] },
      questionCategories: { with: { category: true } },
    },
  });
}

export async function getCategories() {
  await requireAdmin();
  return db.query.categoryTable.findMany({ orderBy: asc(categoryTable.slug) });
}

function normalizeSlug(value: string | null | undefined) {
  return value?.trim().toLowerCase().slice(0, MAX_SLUG_LENGTH) ?? "";
}

export async function createQuestion(data: {
  no: number;
  slug: string;
  title: string;
  question: string | null;
  flag: string | null;
  score: number;
  difficulty: (typeof DIFFICULTIES)[number];
  site_url: string | null;
  unlocks_challenge_id: string | null;
}) {
  try {
    await requireAdmin();

    const no = Number(data.no);
    const score = Number(data.score);
    const title = data.title?.trim();
    const slug = normalizeSlug(data.slug);

    if (!Number.isInteger(no) || no < 0) {
      return Errors.Unsuccessful("Chapter number must be a non-negative whole number.");
    }
    if (!title || title.length > MAX_TITLE_LENGTH) {
      return Errors.Unsuccessful("Title must be 1-200 characters.");
    }
    if (!slug || !SLUG_PATTERN.test(slug)) {
      return Errors.Unsuccessful(
        "Slug must be lowercase letters/numbers with single hyphens (e.g. 'legacy-login').",
      );
    }
    if (!Number.isInteger(score) || score < 0) {
      return Errors.Unsuccessful("Score must be a non-negative whole number.");
    }
    if (!DIFFICULTIES.includes(data.difficulty)) {
      return Errors.Unsuccessful("Invalid difficulty.");
    }

    try {
      const [question] = await db
        .insert(questionTable)
        .values({
          no,
          slug,
          title,
          question: normalizeNullableText(data.question, MAX_QUESTION_LENGTH),
          flag: normalizeNullableText(data.flag, MAX_FLAG_LENGTH),
          score,
          difficulty: data.difficulty,
          site_url: normalizeNullableText(data.site_url, 500),
          unlocks_challenge_id: data.unlocks_challenge_id || null,
        })
        .returning();
      return { message: "Challenge created", error: false, question };
    } catch (e) {
      if (typeof e === "object" && e !== null && "code" in e && e.code === "23505") {
        return Errors.Unsuccessful(`Challenge ${no} or slug "${slug}" already exists.`);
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
  data: {
    title: string;
    slug: string;
    question: string | null;
    flag: string | null;
    score: number;
    difficulty: (typeof DIFFICULTIES)[number];
    site_url: string | null;
    unlocks_challenge_id: string | null;
  },
) {
  try {
    await requireAdmin();

    const score = Number(data.score);
    const title = data.title?.trim();
    const slug = normalizeSlug(data.slug);

    if (!title || title.length > MAX_TITLE_LENGTH) {
      return Errors.Unsuccessful("Title must be 1-200 characters.");
    }
    if (!slug || !SLUG_PATTERN.test(slug)) {
      return Errors.Unsuccessful(
        "Slug must be lowercase letters/numbers with single hyphens (e.g. 'legacy-login').",
      );
    }
    if (!Number.isInteger(score) || score < 0) {
      return Errors.Unsuccessful("Score must be a non-negative whole number.");
    }
    if (!DIFFICULTIES.includes(data.difficulty)) {
      return Errors.Unsuccessful("Invalid difficulty.");
    }
    if (data.unlocks_challenge_id === id) {
      return Errors.Unsuccessful("A challenge can't unlock itself.");
    }

    try {
      const [updated] = await db
        .update(questionTable)
        .set({
          title,
          slug,
          question: normalizeNullableText(data.question, MAX_QUESTION_LENGTH),
          flag: normalizeNullableText(data.flag, MAX_FLAG_LENGTH),
          score,
          difficulty: data.difficulty,
          site_url: normalizeNullableText(data.site_url, 500),
          unlocks_challenge_id: data.unlocks_challenge_id || null,
        })
        .where(eq(questionTable.id, id))
        .returning({ id: questionTable.id });

      if (!updated) return Errors.NotFound("Challenge no longer exists.");
      return { message: "Challenge updated", error: false };
    } catch (e) {
      if (typeof e === "object" && e !== null && "code" in e && e.code === "23505") {
        return Errors.Unsuccessful(
          "That flag or slug is already used by another challenge.",
        );
      }
      console.error("Question update failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

// Replaces this question's full set of category tags in one go — simpler
// for a small admin form (a multi-select checkbox list) than diffing
// individual add/remove calls.
export async function setQuestionCategories(
  questionId: string,
  categoryIds: string[],
) {
  try {
    await requireAdmin();

    try {
      await db.transaction(async (tx) => {
        await tx
          .delete(questionCategoryTable)
          .where(eq(questionCategoryTable.question_id, questionId));
        if (categoryIds.length > 0) {
          await tx.insert(questionCategoryTable).values(
            categoryIds.map((categoryId) => ({
              question_id: questionId,
              category_id: categoryId,
            })),
          );
        }
      });
      return { message: "Categories updated", error: false };
    } catch (e) {
      console.error("Category update failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

// Deleting a challenge that already has recorded submissions is blocked —
// submissionTable.question_id is a hard (restrict-on-delete) foreign key
// into this row. A predecessor's unlocks_challenge_id pointing at this
// row is NOT a blocker (it's declared onDelete: "set null" — deleting the
// target just clears that predecessor's unlock instead of erroring).
// Rather than pre-checking the submissions case, just let Postgres reject
// the delete and translate the FK violation into a message that explains
// why.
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
