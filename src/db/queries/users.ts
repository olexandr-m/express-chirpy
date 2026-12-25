import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, User, users, UserResponse } from "../schema.js";

export async function createUser(user: NewUser): Promise<UserResponse | undefined> {
  const [result] = await db.insert(users).values(user).onConflictDoNothing({ target: users.email }).returning({
    id: users.id,
    createdAt: users.createdAt,
    updatedAt: users.updatedAt,
    email: users.email,
  });
  return result;
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  const [result] = await db.select().from(users).where(eq(users.email, email));
  return result;
}

export async function reset() {
  await db.delete(users);
}
