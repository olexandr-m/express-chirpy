import type { Request, Response } from "express";
import { upgradeUserToChirpyRed } from "../db/queries/users.js";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { config } from "../config.js";
import { getAPIKey } from "./auth.js";

export async function handlerPolkaWebhook(req: Request, res: Response): Promise<void> {
  let apiKey: string;
  try {
    apiKey = getAPIKey(req);
  } catch {
    throw new UnauthorizedError("Missing or malformed API key");
  }

  if (apiKey !== config.api.polkaKey) {
    throw new UnauthorizedError("Invalid API key");
  }

  type Parameters = {
    event: string;
    data: {
      userId: string;
    };
  };

  const params: Parameters = req.body;
  if (!params || typeof params.event !== "string") {
    throw new BadRequestError("Invalid webhook payload");
  }

  if (params.event !== "user.upgraded") {
    res.status(204).send();
    return;
  }

  if (!params.data || typeof params.data.userId !== "string") {
    throw new BadRequestError("Missing userId in webhook data");
  }

  const upgradedUser = await upgradeUserToChirpyRed(params.data.userId);
  if (!upgradedUser) {
    throw new NotFoundError(`User with id ${params.data.userId} not found`);
  }

  res.status(204).send();
}
