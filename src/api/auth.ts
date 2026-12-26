import { hash, verify } from "argon2";
import { UnauthorizedError, BadRequestError } from "./errors.js";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import type { Request } from "express";
import crypto from "node:crypto";

type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export async function hashPassword(password: string): Promise<string> {
  return hash(password);
}

export async function checkPasswordHash(password: string, hash: string): Promise<boolean> {
  return verify(hash, password);
}

export function makeJWT(userID: string, expiresIn: number, secret: string): string {
  const iat = Math.floor(Date.now() / 1000);
  const payload: Payload = {
    iss: "chirpy",
    sub: userID,
    iat,
    exp: iat + expiresIn,
  };

  return jwt.sign(payload, secret);
}

export function validateJWT(tokenString: string, secret: string): string {
  let decoded: string | JwtPayload;

  try {
    decoded = jwt.verify(tokenString, secret);
  } catch {
    throw new UnauthorizedError("Invalid or expired token");
  }

  if (typeof decoded === "string" || !decoded.sub) {
    throw new UnauthorizedError("Invalid token payload");
  }

  return decoded.sub;
}

export function extractBearerToken(authorization: string | undefined): string {
  if (!authorization) {
    throw new BadRequestError("Missing authorization header");
  }

  const trimmed = authorization.trim();
  if (!trimmed.startsWith("Bearer ")) {
    throw new BadRequestError("Invalid authorization header");
  }

  const token = trimmed.slice("Bearer ".length).trim();
  if (!token || token.includes(" ")) {
    throw new BadRequestError("Invalid authorization header");
  }

  return token;
}

export function getBearerToken(req: Request): string {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new Error("Authorization header is missing");
  }
  return extractBearerToken(authHeader);
}

export function makeRefreshToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function getAPIKey(req: Request): string {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new Error("Authorization header is missing");
  }

  return extractAPIKey(authHeader);
}

function extractAPIKey(header: string): string {
  const trimmed = header.trim();
  const prefix = "ApiKey ";

  if (!trimmed.startsWith(prefix)) {
    throw new Error("Malformed Authorization header");
  }

  const key = trimmed.slice(prefix.length).trim();
  if (!key) {
    throw new Error("API key is missing");
  }

  return key;
}
