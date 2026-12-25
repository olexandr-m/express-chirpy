import { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { hashPassword } from "./auth.js";
import { checkPasswordHash } from "./auth.js";
import { User } from "../db/schema.js";

export async function handlerCreateUser(req: Request, res: Response): Promise<void> {
  type Parameters = {
    email: string;
    password: string;
  };

  const params: Parameters = req.body;

  if (!params || typeof params.email !== "string" || typeof params.password !== "string") {
    throw new BadRequestError("Missing required fields");
  }

  const hashedPassword = await hashPassword(params.password);

  const user = await createUser({
    email: params.email,
    hashedPassword,
  });

  if (!user) {
    throw new BadRequestError("User with that email already exists");
  }

  respondWithJSON(res, 201, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}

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
