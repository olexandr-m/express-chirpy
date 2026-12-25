import { hash, verify } from "argon2";
import { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { getUserByEmail } from "../db/queries/users.js";
import { User } from "../db/schema.js";

export async function handlerLogin(req: Request, res: Response): Promise<void> {
  type Parameters = {
    email: string;
    password: string;
  };

  const params: Parameters = req.body;
  if (!params || typeof params.email !== "string" || typeof params.password !== "string") {
    throw new BadRequestError("Missing required fields");
  }

  let user: User | undefined;
  let matching = false;

  try {
    user = await getUserByEmail(params.email);
    if (user) {
      matching = await checkPasswordHash(params.password, user.hashedPassword);
    }
  } catch {
    throw new UnauthorizedError("incorrect email or password");
  }

  if (!user || !matching) {
    throw new UnauthorizedError("incorrect email or password");
  }

  respondWithJSON(res, 200, {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
  });
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
  return verify(hash, password);
}
