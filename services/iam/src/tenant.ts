import type { Request, Response, NextFunction } from "express";

export interface TenantRequest extends Request {
  tenantId?: string;
}

export function requireTenantContext(
  req: TenantRequest,
  res: Response,
  next: NextFunction
) {
  const tenantId = req.header("x-tenant-id") ?? req.body?.tenantId;
  if (!tenantId) {
    res.status(400).json({ error: "tenant_id_required" });
    return;
  }
  req.tenantId = tenantId;
  next();
}
