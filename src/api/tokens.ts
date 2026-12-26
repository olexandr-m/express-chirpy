import type { Request, Response } from "express";
import { config } from "../config.js";
import { getBearerToken, makeJWT } from "./auth.js";
import { revokeRefreshToken, userForRefreshToken } from "../db/queries/refresh-tokens.js";
import { UnauthorizedError } from "./errors.js";
import { respondWithJSON } from "./json.js";

export async function handlerRefresh(req: Request, res: Response): Promise<void> {
  let refreshToken: string;
  try {
    refreshToken = getBearerToken(req);
  } catch {
    throw new UnauthorizedError("Missing or malformed authorization header");
  }

  const user = await userForRefreshToken(refreshToken);
  if (!user) {
    throw new UnauthorizedError("Invalid, expired, or revoked refresh token");
  }

  const ONE_HOUR_IN_SECONDS = 3600;
  const accessToken = makeJWT(user.id, ONE_HOUR_IN_SECONDS, config.api.jwtSecret);

  respondWithJSON(res, 200, {
    token: accessToken,
  });
}

export async function handlerRevoke(req: Request, res: Response): Promise<void> {
  let refreshToken: string;
  try {
    refreshToken = getBearerToken(req);
  } catch {
    throw new UnauthorizedError("Missing or malformed authorization header");
  }

  await revokeRefreshToken(refreshToken);

  res.status(204).send();
}
