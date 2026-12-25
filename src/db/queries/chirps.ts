import { asc } from "drizzle-orm";
import { db } from "../index.js";
import { NewChirp, Chirp, chirps } from "../schema.js";

export async function createChirp(chirp: NewChirp): Promise<Chirp> {
  const [result] = await db.insert(chirps).values(chirp).returning();
  return result;
}

export async function getChirps(): Promise<Chirp[]> {
  return await db.select().from(chirps).orderBy(asc(chirps.createdAt));
}
