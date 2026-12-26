import { asc, eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewChirp, Chirp, chirps } from "../schema.js";

export async function createChirp(chirp: NewChirp): Promise<Chirp> {
  const [result] = await db.insert(chirps).values(chirp).returning();
  return result;
}

export async function getChirps(): Promise<Chirp[]> {
  return await db.select().from(chirps).orderBy(asc(chirps.createdAt));
}

export async function getChirp(id: string): Promise<Chirp> {
  const [result] = await db.select().from(chirps).where(eq(chirps.id, id));
  return result;
}

export async function deleteChirp(id: string) {
  const [result] = await db.delete(chirps).where(eq(chirps.id, id)).returning();
  return result;
}
