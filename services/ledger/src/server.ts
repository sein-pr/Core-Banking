import express from "express";
import { auditLogger } from "./audit";
import { LedgerService } from "./ledger";
import type { TransactionInput } from "./types";
import { requireTenantContext, type TenantRequest } from "./tenant";

const app = express();
const ledger = new LedgerService();

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "ledger" });
});

app.post("/transactions", requireTenantContext, (req: TenantRequest, res) => {
  try {
    const result = ledger.postTransaction(req.tenantId!, req.body as TransactionInput);
    auditLogger.info("ledger_transaction_posted", {
      tenantId: req.tenantId,
      externalId: req.body.externalId,
      replayed: result.replayed,
    });
    res.status(201).json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown_error";
    res.status(400).json({ error: message });
  }
});

app.get("/balances", requireTenantContext, (req: TenantRequest, res) => {
  res.json({ balances: ledger.getBalances(req.tenantId!) });
});

app.get("/journal", requireTenantContext, (req: TenantRequest, res) => {
  res.json({ journal: ledger.getJournal(req.tenantId!) });
});

app.get("/reconcile", requireTenantContext, (req: TenantRequest, res) => {
  res.json(ledger.reconcile(req.tenantId!));
});

app.post("/replay-verify", requireTenantContext, (req: TenantRequest, res) => {
  res.json(ledger.verifyReplay(req.tenantId!));
});

app.post("/recover", requireTenantContext, (req: TenantRequest, res) => {
  res.json(ledger.recoverFromJournal(req.tenantId!));
});

app.listen(process.env.PORT ?? 4400, () => {
  auditLogger.info("ledger_started", { port: process.env.PORT ?? 4400 });
});
