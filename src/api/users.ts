import { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError } from "./errors.js";
import { createUser } from "../db/queries/users.js";

export async function handlerCreateUser(req: Request, res: Response): Promise<void> {
  type Parameters = {
    email: string;
  };

  const params: Parameters = req.body;

  if (!params || typeof params.email !== "string") {
    throw new BadRequestError("Missing required fields");
  }

  const user = await createUser({
    email: params.email,
  });

  if (!user) {
    throw new Error("Could not create user");
  }

  respondWithJSON(res, 201, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
}
