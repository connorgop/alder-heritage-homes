import { readdir, readFile } from "node:fs/promises";
import { asc, desc, eq } from "drizzle-orm";
import { drizzle as drizzleNode } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import {
  GoogleReview,
  InsertGoogleReview,
  InsertLead,
  googleReviews,
  leads,
  settings,
} from "../drizzle/schema";

type AppDb = ReturnType<typeof drizzleNode> | ReturnType<typeof drizzlePglite>;

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

const cache = globalThis as unknown as {
  alderDb?: AppDb;
  alderReady?: Promise<AppDb>;
};

async function applyLocalMigrations(client: PGlite) {
  await client.exec("create table if not exists schema_migrations (name text primary key)");
  const done = new Set(
    (await client.query<{ name: string }>("select name from schema_migrations")).rows.map((r) => r.name),
  );
  const files = (await readdir("migrations").catch(() => [])).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files.filter((f) => !done.has(f))) {
    const migration = await readFile(`migrations/${file}`, "utf8");
    await client.transaction(async (tx) => {
      await tx.exec(migration);
      await tx.query("insert into schema_migrations (name) values ($1)", [file]);
    });
  }
}

async function startLocal(): Promise<AppDb> {
  const client = new PGlite(process.env.NODE_ENV === "production" ? undefined : ".pglite");
  await applyLocalMigrations(client);
  return drizzlePglite(client);
}

export async function getDb(): Promise<AppDb | null> {
  if (cache.alderDb) return cache.alderDb;
  if (!cache.alderReady) {
    cache.alderReady = (async () => {
      if (databaseUrl !== "") {
        const pool = new pg.Pool({ connectionString: databaseUrl, max: 5 });
        cache.alderDb = drizzleNode(pool);
        return cache.alderDb;
      }
      const building =
        process.env.npm_lifecycle_event === "build" || process.env.NEXT_PHASE === "phase-production-build";
      if (published && !building) {
        throw new Error("DATABASE_URL is not set: declare the database in cursor-app.json and publish again");
      }
      cache.alderDb = await startLocal();
      return cache.alderDb;
    })().catch((error: unknown) => {
      cache.alderReady = undefined;
      throw error;
    });
  }
  try {
    return await cache.alderReady;
  } catch (error) {
    console.warn("[Database] Failed to connect:", error);
    return null;
  }
}

export async function insertLead(lead: InsertLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(leads).values(lead);
}

export async function getAllLeads() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(leads).orderBy(desc(leads.createdAt));
}

export async function getLeadById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(leads).where(eq(leads.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getGoogleReviews(): Promise<GoogleReview[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(googleReviews)
    .where(eq(googleReviews.isVisible, 1))
    .orderBy(asc(googleReviews.sortOrder), desc(googleReviews.createdAt));
}

export async function upsertGoogleReviews(reviews: InsertGoogleReview[]): Promise<void> {
  const db = await getDb();
  if (!db) return;
  for (const review of reviews) {
    await db.insert(googleReviews).values(review).onConflictDoUpdate({
      target: googleReviews.authorName,
      set: {
        rating: review.rating,
        text: review.text,
        relativeTimeDescription: review.relativeTimeDescription,
        authorPhotoUrl: review.authorPhotoUrl,
        updatedAt: new Date(),
      },
    });
  }
}

export async function getLastReviewSync(): Promise<Date | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(settings).where(eq(settings.key, "last_review_sync")).limit(1);
  if (result.length === 0 || !result[0].value) return null;
  return new Date(result[0].value);
}

export async function setLastReviewSync(date: Date): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(settings).values({ key: "last_review_sync", value: date.toISOString() }).onConflictDoUpdate({
    target: settings.key,
    set: { value: date.toISOString(), updatedAt: new Date() },
  });
}

export async function updateLeadStatus(
  id: number,
  status: "new" | "contacted" | "qualified" | "closed" | "lost",
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(leads).set({ status, updatedAt: new Date() }).where(eq(leads.id, id));
}

export async function seedGoogleReviews(reviews: InsertGoogleReview[]): Promise<void> {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(googleReviews).limit(1);
  if (existing.length > 0) return;
  for (let i = 0; i < reviews.length; i++) {
    await db.insert(googleReviews).values({ ...reviews[i], sortOrder: i });
  }
}
