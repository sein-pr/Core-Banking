import express from "express";
import { auditLogger } from "./audit";
import { CifService } from "./cif";
import type { Channel } from "./types";
import { requireTenantContext, type TenantRequest } from "./tenant";

const app = express();
const cif = new CifService();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "cif" });
});

app.post("/customers/onboard", requireTenantContext, (req: TenantRequest, res) => {
  const { customerId, fullName, segment, monthlyIncome, monthlySpend, consent } = req.body as {
    customerId: string;
    fullName: string;
    segment: "retail" | "commercial" | "microfinance";
    monthlyIncome?: number;
    monthlySpend?: number;
    consent?: { personalization?: boolean; coaching?: boolean };
  };

  if (!customerId || !fullName || !segment) {
    res.status(400).json({ error: "customer_id_full_name_segment_required" });
    return;
  }

  const profile = cif.onboard({
    tenantId: req.tenantId!,
    customerId,
    fullName,
    segment,
    monthlyIncome,
    monthlySpend,
    consent,
  });

  auditLogger.info("cif_customer_onboarded", {
    tenantId: req.tenantId,
    customerId,
    segment,
  });

  res.status(201).json(profile);
});

app.get("/customers/:customerId/profile", requireTenantContext, (req: TenantRequest, res) => {
  const profile = cif.getProfile(req.tenantId!, req.params.customerId);
  if (!profile) {
    res.status(404).json({ error: "customer_not_found" });
    return;
  }
  res.json(profile);
});

app.put("/customers/:customerId/profile", requireTenantContext, (req: TenantRequest, res) => {
  const profile = cif.updateProfile(req.tenantId!, req.params.customerId, req.body);
  if (!profile) {
    res.status(404).json({ error: "customer_not_found" });
    return;
  }

  auditLogger.info("cif_profile_updated", {
    tenantId: req.tenantId,
    customerId: req.params.customerId,
  });
  res.json(profile);
});

app.put("/customers/:customerId/consent", requireTenantContext, (req: TenantRequest, res) => {
  const profile = cif.updateConsent(req.tenantId!, req.params.customerId, req.body);
  if (!profile) {
    res.status(404).json({ error: "customer_not_found" });
    return;
  }

  auditLogger.info("cif_consent_updated", {
    tenantId: req.tenantId,
    customerId: req.params.customerId,
    consent: req.body,
  });
  res.json(profile);
});

app.post("/customers/:customerId/behavior", requireTenantContext, (req: TenantRequest, res) => {
  const { type, value } = req.body as { type: string; value: number };
  if (!type || typeof value !== "number") {
    res.status(400).json({ error: "type_and_numeric_value_required" });
    return;
  }

  const profile = cif.ingestBehavior(req.tenantId!, req.params.customerId, { type, value });
  if (!profile) {
    res.status(404).json({ error: "customer_not_found" });
    return;
  }

  res.json(profile);
});

app.get(
  "/customers/:customerId/channels/:channel",
  requireTenantContext,
  (req: TenantRequest, res) => {
    const channel = req.params.channel as Channel;
    if (!["mobile", "atm", "branch"].includes(channel)) {
      res.status(400).json({ error: "invalid_channel" });
      return;
    }

    const view = cif.getChannelView(req.tenantId!, req.params.customerId, channel);
    if (!view) {
      res.status(404).json({ error: "customer_not_found" });
      return;
    }
    res.json(view);
  }
);

app.get("/customers/:customerId/nba", requireTenantContext, (req: TenantRequest, res) => {
  const result = cif.getNba(req.tenantId!, req.params.customerId);
  if ("error" in result) {
    const status = result.error === "personalization_consent_required" ? 403 : 404;
    res.status(status).json(result);
    return;
  }

  res.json(result);
});

app.post("/customers/:customerId/coaching", requireTenantContext, (req: TenantRequest, res) => {
  const { question } = req.body as { question: string };
  if (!question) {
    res.status(400).json({ error: "question_required" });
    return;
  }

  const result = cif.getCoaching(req.tenantId!, req.params.customerId, question);
  if ("error" in result) {
    const status = result.error === "coaching_consent_required" ? 403 : 404;
    res.status(status).json(result);
    return;
  }

  auditLogger.info("cif_coaching_requested", {
    tenantId: req.tenantId,
    customerId: req.params.customerId,
    escalated: result.escalated,
  });

  res.json(result);
});

app.listen(process.env.PORT ?? 4300, () => {
  auditLogger.info("cif_started", { port: process.env.PORT ?? 4300 });
});
