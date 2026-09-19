import {
  type AnyPgColumn,
  bigint,
  boolean,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const userTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull(),
  email: text("email").unique().notNull(),
  password: text("password").notNull(),
  role: text("role", { enum: ["participant", "admin"] })
    .default("participant")
    .notNull(),
  // Attributes GitHub Actions SSH-session dispatches (sshSessionTable,
  // src/actions/sshSession.ts) to a player's GitHub account. Optional —
  // only needed by teams attempting the GH-Actions-delivered finale.
  github_username: text("github_username"),
}).enableRLS();

export const userRelations = relations(userTable, ({ many }) => ({
  submissions: many(submissionTable),
  sshSessions: many(sshSessionTable),
}));

export const questionTable = pgTable("questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Display/sort order only. Previously also served as an unlock-gate
  // target for userTable.progress — that coupling is gone (every
  // challenge is independently checkable; see flagSubmit.ts), so `no` is
  // now just a stable authoring/sort hint, not an access-control key.
  no: bigint("no", { mode: "number" }).unique().notNull(),
  // Stable id for URLs, GH Actions dispatch payloads, etc. — decoupled
  // from `no` so renumbering/reordering never breaks a live link.
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  question: text("question"),
  // Nullable on purpose: a question with no flag configured yet is an
  // honest "not designed" state, not a fabricated placeholder answer.
  flag: text("flag").unique(),
  score: bigint("score", { mode: "number" }).notNull(),
  difficulty: text("difficulty", {
    enum: ["easy", "medium", "hard", "expert"],
  }).notNull(),
  // External URL/subdomain hosting the live challenge (one of the 13
  // sites). Null for pure-download/bonus-track entries that ship entirely
  // as assetTable rows.
  site_url: text("site_url"),
  // Solving THIS challenge reveals the target's `site_url` on the hub
  // (see flagSubmit.ts) — gates visibility of the next site only, never
  // submission itself. Nullable: most challenges have no successor.
  unlocks_challenge_id: uuid("unlocks_challenge_id").references(
    (): AnyPgColumn => questionTable.id,
    { onDelete: "set null" },
  ),
}).enableRLS();

export const questionRelations = relations(questionTable, ({ many, one }) => ({
  submissions: many(submissionTable),
  assets: many(assetTable),
  questionCategories: many(questionCategoryTable),
  sshSessions: many(sshSessionTable),
  unlocksChallenge: one(questionTable, {
    fields: [questionTable.unlocks_challenge_id],
    references: [questionTable.id],
  }),
}));

export const submissionTable = pgTable(
  "submission",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    question_id: uuid("question_id")
      .references(() => questionTable.id)
      .notNull(),
    user_id: uuid("user_id")
      .references(() => userTable.id, { onDelete: "cascade" })
      .notNull(),
    position: bigint("position", { mode: "number" }).notNull(),
    time: timestamp({ withTimezone: true, mode: "string" }).notNull(),
  },
  (t) => ({
    first: unique("custom_name")
      .on(t.question_id, t.user_id)
      .nullsNotDistinct(),
    second: unique("custom_name2")
      .on(t.question_id, t.position)
      .nullsNotDistinct(),
  }),
).enableRLS();

export const submissionRelations = relations(
  submissionTable,
  ({ one, many }) => ({
    question: one(questionTable, {
      fields: [submissionTable.question_id],
      references: [questionTable.id],
    }),
    user: one(userTable, {
      fields: [submissionTable.user_id],
      references: [userTable.id],
    }),
    assets: many(assetTable),
  }),
);

export const assetTable = pgTable("asset", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  question_id: uuid("question_id")
    .references(() => questionTable.id)
    .notNull(),
  url: text("url").notNull(),
  type: text("type", {
    enum: ["image", "video", "audio", "zip", "pdf", "srt", "url"],
  }).notNull(),
  downloadable: boolean("downloadable").notNull(),
}).enableRLS();

export const assetRelations = relations(assetTable, ({ one }) => ({
  question: one(questionTable, {
    fields: [assetTable.question_id],
    references: [questionTable.id],
  }),
  transcript: one(transcriptTable, {
    fields: [assetTable.id],
    references: [transcriptTable.audio_id],
  }),
}));

export const transcriptTable = pgTable("transcript", {
  audio_id: uuid("audio_id")
    .primaryKey()
    .references(() => assetTable.id),
  transcript_id: uuid("transcript_id")
    .notNull()
    .references(() => assetTable.id),
});

export const transcriptRelations = relations(transcriptTable, ({ one }) => ({
  audio: one(assetTable, {
    fields: [transcriptTable.audio_id],
    references: [assetTable.id],
  }),
  transcript: one(assetTable, {
    fields: [transcriptTable.transcript_id],
    references: [assetTable.id],
  }),
}));

// The six challenge disciplines a question can blend (web/crypto/pwn/
// osint/re/malware — see questionCategoryTable). Seeded once; slugs are
// referenced by src/config/categories.ts for chip styling.
export const categoryTable = pgTable("category", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug", {
    enum: ["web", "crypto", "pwn", "osint", "re", "malware"],
  })
    .unique()
    .notNull(),
  label: text("label").notNull(),
  accent_color: text("accent_color").notNull(),
}).enableRLS();

export const categoryRelations = relations(categoryTable, ({ many }) => ({
  questionCategories: many(questionCategoryTable),
}));

// Many-to-many join: a challenge can blend more than one discipline (e.g.
// a web-vuln entry point plus a crypto extraction step).
export const questionCategoryTable = pgTable(
  "question_category",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    question_id: uuid("question_id")
      .references(() => questionTable.id, { onDelete: "cascade" })
      .notNull(),
    category_id: uuid("category_id")
      .references(() => categoryTable.id, { onDelete: "cascade" })
      .notNull(),
  },
  (t) => ({
    unique: unique("question_category_unique").on(
      t.question_id,
      t.category_id,
    ),
  }),
).enableRLS();

export const questionCategoryRelations = relations(
  questionCategoryTable,
  ({ one }) => ({
    question: one(questionTable, {
      fields: [questionCategoryTable.question_id],
      references: [questionTable.id],
    }),
    category: one(categoryTable, {
      fields: [questionCategoryTable.category_id],
      references: [categoryTable.id],
    }),
  }),
);

// Tracks the finale's GitHub-Actions-delivered SSH access (see
// src/actions/sshSession.ts) — one ephemeral runner/tmate session per
// team per attempt, requested on demand rather than provisioned upfront.
export const sshSessionTable = pgTable("ssh_session", {
  id: uuid("id").defaultRandom().primaryKey(),
  question_id: uuid("question_id")
    .references(() => questionTable.id, { onDelete: "cascade" })
    .notNull(),
  user_id: uuid("user_id")
    .references(() => userTable.id, { onDelete: "cascade" })
    .notNull(),
  status: text("status", {
    enum: ["pending", "active", "expired", "revoked"],
  })
    .default("pending")
    .notNull(),
  workflow_run_id: text("workflow_run_id"),
  // The `ssh <session>@<region>.tmate.io` connection string, once the
  // dispatched workflow reports back that the tunnel is ready.
  tunnel_target: text("tunnel_target"),
  requested_at: timestamp({ withTimezone: true, mode: "string" }).notNull(),
  expires_at: timestamp({ withTimezone: true, mode: "string" }).notNull(),
}).enableRLS();

export const sshSessionRelations = relations(sshSessionTable, ({ one }) => ({
  question: one(questionTable, {
    fields: [sshSessionTable.question_id],
    references: [questionTable.id],
  }),
  user: one(userTable, {
    fields: [sshSessionTable.user_id],
    references: [userTable.id],
  }),
}));

// Site-wide downloadable resources (player rulebook, etc.) — not tied to a
// specific chapter, so it doesn't belong on assetTable. Editable entirely
// from /admin/resources; replaces the old hardcoded src/config/resources.ts
// array so adding a resource is an upload + form submit, not a code edit.
export const resourceTable = pgTable("resource", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  href: text("href").notNull(),
  kind: text("kind", {
    enum: ["briefing", "image", "archive", "document", "link"],
  }).notNull(),
  created_at: timestamp({ withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull(),
}).enableRLS();
