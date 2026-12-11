import {
  boolean,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Editable site text, plus a few internal `_`-prefixed bookkeeping keys. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

/**
 * Games. Rows are created by the GitHub sync (one per repo) or by hand in the
 * admin. After creation the admin is the source of truth: the sync never
 * overwrites a row it has already inserted.
 */
export const games = pgTable("games", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  repo: text("repo").unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  platforms: text("platforms").array().notNull().default(["Browser"]),
  releaseDate: text("release_date"), // YYYY-MM-DD
  playUrl: text("play_url"),
  sourceUrl: text("source_url"),
  coverUrl: text("cover_url"),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** YouTube videos. Created by the feed sync or by pasting a link in the admin. */
export const videos = pgTable("videos", {
  id: serial("id").primaryKey(),
  youtubeId: text("youtube_id").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  isShort: boolean("is_short").notNull().default(false),
  /** Which Content shelf it sits on (a key from SITE.shelves), or null for none. Filled from YouTube playlists. */
  shelf: text("shelf"),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  gameTitle: text("game_title").notNull(),
  gameDescription: text("game_description").notNull().default(""),
  platform: text("platform").notNull().default(""),
  rating: real("rating").notNull().default(5),
  body: text("body").notNull().default(""),
  coverUrl: text("cover_url"),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
  publishedAt: text("published_at"), // YYYY-MM-DD
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Devon's Trick Shot Challenge: one trick shot, the video of him landing it,
 * a how-to video, the steps to set it up and the rules for trying it.
 * Steps and rules are ordered lists of plain text.
 */
export const challenges = pgTable("challenges", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  coverUrl: text("cover_url"),
  /** YouTube id of the video of the shot landing. */
  resultVideo: text("result_video"),
  resultShort: boolean("result_short").notNull().default(false),
  /** YouTube id of the step-by-step walkthrough. */
  howtoVideo: text("howto_video"),
  howtoShort: boolean("howto_short").notNull().default(false),
  steps: text("steps").array().notNull().default([]),
  rules: text("rules").array().notNull().default([]),
  visible: boolean("visible").notNull().default(true),
  position: integer("position").notNull().default(0),
  publishedAt: text("published_at"), // YYYY-MM-DD
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Game = typeof games.$inferSelect;
export type Video = typeof videos.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type Challenge = typeof challenges.$inferSelect;
