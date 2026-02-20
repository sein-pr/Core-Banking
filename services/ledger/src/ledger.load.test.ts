import { describe, expect, it } from "vitest";
import { LedgerService } from "./ledger";

describe("LedgerService load invariants", () => {
  it("keeps debits and credits balanced under production-like posting volume", () => {
    const ledger = new LedgerService();
    const tenantId = "tenant-load";
    const txCount = 5000;

    for (let i = 0; i < txCount; i += 1) {
      ledger.postTransaction(tenantId, {
        externalId: `load-${i}`,
        description: "high-volume posting simulation",
        currency: "USD",
        lines: [
          { accountId: "asset.cash", side: "debit", amount: 1 },
          { accountId: "liability.customer.pool", side: "credit", amount: 1 },
        ],
      });
    }

    const reconciliation = ledger.reconcile(tenantId);
    const replay = ledger.verifyReplay(tenantId);

    expect(reconciliation.balanced).toBe(true);
    expect(reconciliation.totalDebits).toBe(txCount);
    expect(reconciliation.totalCredits).toBe(txCount);
    expect(replay.matches).toBe(true);
  });
});
