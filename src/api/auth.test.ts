import { describe, it, expect, beforeAll } from "vitest";
import { makeJWT, validateJWT, hashPassword, checkPasswordHash, extractBearerToken } from "./auth.js";
import { BadRequestError } from "../api/errors.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });

  it("should return false for an incorrect password", async () => {
    const result = await checkPasswordHash("wrongPassword", hash1);
    expect(result).toBe(false);
  });
});

describe("JWT Creation and Validation", () => {
  const userID = "f0f87ec2-a8b5-48cc-b66a-a85ce7c7b862";
  const secret = "super-secret-key";
  const wrongSecret = "wrong-secret-key";

  it("should create and validate a valid JWT", () => {
    const token = makeJWT(userID, 3600, secret);
    const extractedUserID = validateJWT(token, secret);
    expect(extractedUserID).toBe(userID);
  });

  it("should reject an expired JWT", () => {
    const expiredToken = makeJWT(userID, -10, secret);
    expect(() => validateJWT(expiredToken, secret)).toThrow();
  });

  it("should reject a JWT signed with the wrong secret", () => {
    const token = makeJWT(userID, 3600, secret);
    expect(() => validateJWT(token, wrongSecret)).toThrow();
  });
});

describe("extractBearerToken", () => {
  it("should extract the token from a valid Bearer header", () => {
    const token = extractBearerToken("Bearer my-secret-token");
    expect(token).toBe("my-secret-token");
  });

  it("should trim extra whitespace around the header and token", () => {
    const token = extractBearerToken("   Bearer   my-secret-token   ");
    expect(token).toBe("my-secret-token");
  });

  it("should throw BadRequestError if header is undefined or empty", () => {
    expect(() => extractBearerToken(undefined)).toThrow(BadRequestError);
    expect(() => extractBearerToken("")).toThrow(BadRequestError);
    expect(() => extractBearerToken("   ")).toThrow(BadRequestError);
  });

  it("should throw BadRequestError if scheme is not Bearer", () => {
    expect(() => extractBearerToken("Basic my-secret-token")).toThrow(BadRequestError);
    expect(() => extractBearerToken("bearer my-secret-token")).toThrow(BadRequestError);
  });

  it("should throw BadRequestError if token is missing or malformed", () => {
    expect(() => extractBearerToken("Bearer")).toThrow(BadRequestError);
    expect(() => extractBearerToken("Bearer   ")).toThrow(BadRequestError);
    expect(() => extractBearerToken("Bearer token1 token2")).toThrow(BadRequestError);
  });
});
