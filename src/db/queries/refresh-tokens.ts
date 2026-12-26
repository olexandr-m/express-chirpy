import { db } from "../index.js";
import { refreshTokens, users } from "../schema.js";
import { and, eq, gt, isNull } from "drizzle-orm";

export type NewRefreshToken = typeof refreshTokens.$inferInsert;

export async function createRefreshToken(tokenData: NewRefreshToken) {
  const [result] = await db.insert(refreshTokens).values(tokenData).returning();
  return result;
}

export async function userForRefreshToken(token: string) {
  const [result] = await db
    .select({
      user: users,
    })
    .from(users)
    .innerJoin(refreshTokens, eq(users.id, refreshTokens.userId))
    .where(
      and(eq(refreshTokens.token, token), isNull(refreshTokens.revokedAt), gt(refreshTokens.expiresAt, new Date())),
    )
    .limit(1);

  return result?.user;
}

export async function revokeRefreshToken(token: string) {
  const now = new Date();
  const [result] = await db
    .update(refreshTokens)
    .set({
      revokedAt: now,
      updatedAt: now,
    })
    .where(eq(refreshTokens.token, token))
    .returning();

  return result;
}
