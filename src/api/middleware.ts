import { Request, Response, NextFunction } from "express";
import { config } from "../config.js";

export function middlewareLogResponse(req: Request, res: Response, next: NextFunction): void {
  res.on("finish", () => {
    const statusCode = res.statusCode;
    if (statusCode >= 300) {
      console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${statusCode}`);
    }
  });
  next();
}

export function middlewareMetricsInc(req: Request, res: Response, next: NextFunction): void {
  res.on("finish", () => {
    config.fileServerHits++;
  });
  next();
}

export function middlewareErrorHandling(err: Error, req: Request, res: Response, next: NextFunction): void {
  console.error(err);
  res.status(500).json({
    error: "Something went wrong on our end",
  });
}
