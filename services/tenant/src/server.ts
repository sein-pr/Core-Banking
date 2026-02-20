import express from "express";
import { auditLogger } from "./audit";
import { ensureTenantPolicy } from "./policy";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "tenant" });
});

app.post("/tenants", ensureTenantPolicy, (req, res) => {
  const { name, region } = req.body as { name: string; region: string };
  const tenantId = `tnt_${Math.random().toString(36).slice(2, 10)}`;
  auditLogger.info("tenant_created", { tenantId, name, region });
  res.status(201).json({ tenantId, name, region });
});

app.listen(process.env.PORT ?? 4100, () => {
  auditLogger.info("tenant_started", { port: process.env.PORT ?? 4100 });
});
