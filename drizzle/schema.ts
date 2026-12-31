import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 30 }).notNull(),
  email: varchar("email", { length: 320 }),
  address: varchar("address", { length: 255 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  situation: text("situation").notNull(),
  source: varchar("source", { length: 100 }).default("lead-capture"),
  status: varchar("status", { length: 20 }).default("new").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

export const googleReviews = pgTable("google_reviews", {
  id: serial("id").primaryKey(),
  authorName: varchar("authorName", { length: 255 }).notNull(),
  authorPhotoUrl: text("authorPhotoUrl"),
  rating: integer("rating").notNull(),
  text: text("text").notNull(),
  relativeTimeDescription: varchar("relativeTimeDescription", { length: 100 }),
  publishedAt: timestamp("publishedAt", { withTimezone: true }),
  isVisible: integer("isVisible").default(1).notNull(),
  sortOrder: integer("sortOrder").default(0),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
  authorNameIdx: uniqueIndex("author_name_idx").on(table.authorName),
}));

export type GoogleReview = typeof googleReviews.$inferSelect;
export type InsertGoogleReview = typeof googleReviews.$inferInsert;

export const settings = pgTable("settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value"),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().notNull(),
});

/** Kept so older admin typings that referenced a signed-in user still compile. */
export type User = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  loginMethod: string | null;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
  lastSignedIn: Date;
};
