import { hash, verify } from "argon2";
import { UnauthorizedError } from "./errors.js";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";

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
