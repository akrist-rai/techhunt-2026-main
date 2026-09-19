// Populates the local dev database with TechHunt 2026's challenge content.
// Run with: npm run db:seed
//
// Idempotent-ish: re-running upserts question rows by their unique `no`
// and category rows by their unique `slug`, rather than duplicating them,
// so it's safe to run again after editing content.ts.
import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../schema";
import { CHALLENGES, SIDE_TRACK } from "./content";
import { CATEGORY_STYLES } from "@/config/categories";

async function main() {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle(client, { schema });

  console.log(`Seeding ${Object.keys(CATEGORY_STYLES).length} categories...`);
  const categoryIdBySlug = new Map<string, string>();
  for (const style of Object.values(CATEGORY_STYLES)) {
    const existing = await db.query.categoryTable.findFirst({
      where: eq(schema.categoryTable.slug, style.slug),
    });
    if (existing) {
      categoryIdBySlug.set(style.slug, existing.id);
    } else {
      const [inserted] = await db
        .insert(schema.categoryTable)
        .values({
          slug: style.slug,
          label: style.label,
          // Resolved once here rather than storing the CSS var name —
          // src/config/categories.ts remains the source of truth for how
          // a slug maps to a Tailwind/CSS token; this is just a plain
          // color value for anything that reads categoryTable directly.
          accent_color: `var(${style.accentVar})`,
        })
        .returning({ id: schema.categoryTable.id });
      categoryIdBySlug.set(style.slug, inserted.id);
    }
  }

  const allChallenges = [...CHALLENGES, ...SIDE_TRACK];
  console.log(
    `Seeding ${CHALLENGES.length} main challenges + ${SIDE_TRACK.length} side-track entries...`,
  );
  for (const challenge of allChallenges) {
    const { assets, categories, ...questionFields } = challenge;

    const existing = await db.query.questionTable.findFirst({
      where: eq(schema.questionTable.no, questionFields.no),
    });

    const questionId = existing
      ? existing.id
      : (
          await db
            .insert(schema.questionTable)
            .values(questionFields)
            .returning({ id: schema.questionTable.id })
        )[0].id;

    if (existing) {
      await db
        .update(schema.questionTable)
        .set(questionFields)
        .where(eq(schema.questionTable.id, questionId));
      // Clear previously-seeded assets/categories for this question so
      // re-running the seed after editing content.ts doesn't accumulate
      // duplicates.
      await db
        .delete(schema.assetTable)
        .where(eq(schema.assetTable.question_id, questionId));
      await db
        .delete(schema.questionCategoryTable)
        .where(eq(schema.questionCategoryTable.question_id, questionId));
    }

    for (const asset of assets) {
      await db
        .insert(schema.assetTable)
        .values({ ...asset, question_id: questionId });
    }

    for (const categorySlug of categories) {
      const categoryId = categoryIdBySlug.get(categorySlug);
      if (!categoryId) continue;
      await db.insert(schema.questionCategoryTable).values({
        question_id: questionId,
        category_id: categoryId,
      });
    }
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@techhunt.local";
  const DEFAULT_SEED_PASSWORD = "changeme123";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD || DEFAULT_SEED_PASSWORD;

  // .env.example only warns about this in a comment, which is easy to miss
  // when seeding a real/shared database for the first time. Refuse outright
  // rather than silently create an admin account with a public, well-known
  // password on anything that isn't the local dev DB.
  const isLocalDb = /localhost|127\.0\.0\.1/.test(
    process.env.DATABASE_URL || "",
  );
  if (adminPassword === DEFAULT_SEED_PASSWORD && !isLocalDb) {
    throw new Error(
      "Refusing to seed the default admin password against a non-local " +
        "DATABASE_URL. Set SEED_ADMIN_PASSWORD in your environment before " +
        "seeding a real/shared database.",
    );
  }

  console.log(`Seeding admin user (${adminEmail})...`);
  const existingAdmin = await db.query.userTable.findFirst({
    where: eq(schema.userTable.email, adminEmail),
  });
  if (!existingAdmin) {
    await db.insert(schema.userTable).values({
      username: "admin",
      email: adminEmail,
      password: await bcrypt.hash(adminPassword, 10),
      role: "admin",
    });
  }

  console.log("Done.");
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
