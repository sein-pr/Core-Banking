import express from "express";
import { buildToken } from "./token";
import { requireTenantContext } from "./tenant";
import { auditLogger } from "./audit";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "iam" });
});

app.post("/token", requireTenantContext, (req, res) => {
  const { subject, roles } = req.body as { subject: string; roles: string[] };
  const token = buildToken({
    subject,
    tenantId: req.tenantId,
    roles,
  });
  auditLogger.info("token_issued", { subject, tenantId: req.tenantId, roles });
  res.json({ token });
});

app.listen(process.env.PORT ?? 4000, () => {
  auditLogger.info("iam_started", { port: process.env.PORT ?? 4000 });
});
