import {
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
  // Starts at 1, not 0: chapter 0 is an ungated prologue (Anaya's intro
  // audio clip, no flag/puzzle of its own — see content.ts), so every new
  // account can immediately attempt chapter 1, the first real challenge.
  progress: bigint("progress", { mode: "number" })
    .default(1)
    .references(() => questionTable.no)
    .notNull(),
  role: text("role", { enum: ["participant", "admin"] })
    .default("participant")
    .notNull(),
}).enableRLS();

export const userRelations = relations(userTable, ({ one, many }) => ({
  submissions: many(submissionTable),
  question: one(questionTable, {
    fields: [userTable.progress],
    references: [questionTable.no],
  }),
}));

export const questionTable = pgTable("questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  no: bigint("no", { mode: "number" }).unique().notNull(),
  title: text("title").notNull(),
  question: text("question"),
  // Nullable on purpose: a handful of story chapters (8, and the still-
  // unwritten finale) genuinely have no designed challenge yet. NULL is
  // the honest representation — flagSubmit.ts's `question.flag !== flag`
  // check already rejects any submission against a null flag for free,
  // and story-todo-banner.tsx uses `!question.flag` to surface the gap
  // in the UI instead of inventing a placeholder answer.
  flag: text("flag").unique(),
  score: bigint("score", { mode: "number" }).notNull(),
}).enableRLS();

export const questionRelations = relations(questionTable, ({ many }) => ({
  submissions: many(submissionTable),
  assets: many(assetTable),
  questions: many(userTable),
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
