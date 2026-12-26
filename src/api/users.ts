import { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { createUser, getUserByEmail, updateUser } from "../db/queries/users.js";
import { hashPassword, makeRefreshToken, getBearerToken, validateJWT } from "./auth.js";
import { checkPasswordHash, makeJWT } from "./auth.js";
import { User } from "../db/schema.js";
import { config } from "../config.js";
import { createRefreshToken } from "../db/queries/refresh-tokens.js";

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
    isChirpyRed: user.isChirpyRed,
  });
}

export async function handlerUpdateUser(req: Request, res: Response): Promise<void> {
  let userId: string;
  try {
    const token = getBearerToken(req);
    userId = validateJWT(token, config.api.jwtSecret);
  } catch {
    throw new UnauthorizedError("Invalid or missing token");
  }

  type Parameters = {
    email: string;
    password: string;
  };

  const params: Parameters = req.body;
  if (!params || typeof params.email !== "string" || typeof params.password !== "string") {
    throw new BadRequestError("Missing required fields");
  }

  const hashedPassword = await hashPassword(params.password);
  const updatedUser = await updateUser(userId, params.email, hashedPassword);

  if (!updatedUser) {
    throw new UnauthorizedError("User not found");
  }

  respondWithJSON(res, 200, {
    id: updatedUser.id,
    createdAt: updatedUser.createdAt,
    updatedAt: updatedUser.updatedAt,
    email: updatedUser.email,
    isChirpyRed: updatedUser.isChirpyRed,
  });
}

export async function handlerLogin(req: Request, res: Response): Promise<void> {
  type Parameters = {
    email: string;
    password: string;
    expiresInSeconds?: number;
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

  const ACCESS_TOKEN_LIFETIME = 3600;
  const REFRESH_TOKEN_LIFETIME = 60 * 24 * 60 * 60 * 1000;

  const accessToken = makeJWT(user.id, ACCESS_TOKEN_LIFETIME, config.api.jwtSecret);
  const refreshTokenString = makeRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_LIFETIME);

  await createRefreshToken({
    token: refreshTokenString,
    userId: user.id,
    expiresAt,
    revokedAt: null,
  });

  respondWithJSON(res, 200, {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    isChirpyRed: user.isChirpyRed,
    token: accessToken,
    refreshToken: refreshTokenString,
  });
}
