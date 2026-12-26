import { Request, Response } from "express";
import { respondWithJSON } from "./json.js";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { createChirp, getChirps, getChirp } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "./auth.js";
import { config } from "../config.js";

const PROFANE_WORDS = ["kerfuffle", "sharbert", "fornax"];

export async function handlerCreateChirp(req: Request, res: Response): Promise<void> {
  type Parameters = {
    body: string;
  };

  let userId: string;
  try {
    const token = getBearerToken(req);
    userId = validateJWT(token, config.api.jwtSecret);
  } catch {
    throw new UnauthorizedError("Invalid or missing token");
  }

  const params: Parameters = req.body;

  if (!params || !params.body) {
    throw new BadRequestError("Missing required fields");
  }

  const cleanedBody = validateChirp(params.body);

  const chirp = await createChirp({
    body: cleanedBody,
    userId,
  });

  respondWithJSON(res, 201, chirp);
}

export async function handlerChirps(req: Request, res: Response): Promise<void> {
  const chirps = await getChirps();
  respondWithJSON(res, 200, chirps);
}

export async function handlerChirp(req: Request, res: Response): Promise<void> {
  const { chirpId } = req.params;

  if (typeof chirpId !== "string" || !chirpId) {
    throw new BadRequestError("Missing chirp ID");
  }

  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError(`Chirp with ID ${chirpId} not found`);
  }

  respondWithJSON(res, 200, chirp);
}

function validateChirp(body: string): string {
  const maxChirpLength = 140;
  if (body.length > maxChirpLength) {
    throw new BadRequestError(`Chirp is too long. Max length is ${maxChirpLength}`);
  }

  return cleanProfanity(body);
}

function cleanProfanity(text: string): string {
  return text
    .split(" ")
    .map((word) => (PROFANE_WORDS.includes(word.toLowerCase()) ? "****" : word))
    .join(" ");
}
