import type { Request, Response, NextFunction } from "express";

const allowedRegions = ["EU", "US", "APAC"];

export function ensureTenantPolicy(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { name, region } = req.body as { name?: string; region?: string };
  if (!name || !region) {
    res.status(400).json({ error: "name_and_region_required" });
    return;
  }
  if (!allowedRegions.includes(region)) {
    res.status(400).json({ error: "region_not_supported" });
    return;
  }
  next();
}
