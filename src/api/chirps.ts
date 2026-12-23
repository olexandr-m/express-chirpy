import { Request, Response } from "express";
import { respondWithError, respondWithJSON } from "./json.js";

const PROFANE_WORDS = ["kerfuffle", "sharbert", "fornax"];

export function handlerValidateChirp(req: Request, res: Response): void {
  type Parameters = {
    body: string;
  };

  const params: Parameters = req.body;

  if (!params || typeof params.body !== "string") {
    respondWithError(res, 400, "Something went wrong");
    return;
  }

  const maxChirpLength = 140;
  if (params.body.length > maxChirpLength) {
    respondWithError(res, 400, "Chirp is too long");
    return;
  }

  const cleanedBody = cleanProfanity(params.body);

  respondWithJSON(res, 200, {
    cleanedBody,
  });
}

function cleanProfanity(text: string): string {
  return text
    .split(" ")
    .map((word) => (PROFANE_WORDS.includes(word.toLowerCase()) ? "****" : word))
    .join(" ");
}
