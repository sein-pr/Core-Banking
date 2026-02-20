import { describe, expect, it } from "vitest";
import { LedgerService } from "./ledger";

describe("LedgerService", () => {
  it("enforces accounting invariants and updates balances", () => {
    const ledger = new LedgerService();

    ledger.postTransaction("tenant-1", {
      externalId: "tx-1",
      description: "cash deposit",
      currency: "USD",
      lines: [
        { accountId: "asset.cash", side: "debit", amount: 100 },
        { accountId: "liability.customer.1", side: "credit", amount: 100 },
      ],
    });

    const reconciliation = ledger.reconcile("tenant-1");
    const balances = ledger.getBalances("tenant-1");

    expect(reconciliation.balanced).toBe(true);
    expect(balances["asset.cash"]).toBe(100);
    expect(balances["liability.customer.1"]).toBe(-100);
  });

  it("supports idempotent posting using external id", () => {
    const ledger = new LedgerService();
    const first = ledger.postTransaction("tenant-1", {
      externalId: "tx-2",
      description: "loan disbursement",
      currency: "USD",
      lines: [
        { accountId: "asset.loans", side: "debit", amount: 500 },
        { accountId: "asset.cash", side: "credit", amount: 500 },
      ],
    });

    const second = ledger.postTransaction("tenant-1", {
      externalId: "tx-2",
      description: "duplicate loan disbursement",
      currency: "USD",
      lines: [
        { accountId: "asset.loans", side: "debit", amount: 500 },
        { accountId: "asset.cash", side: "credit", amount: 500 },
      ],
    });

    expect(second.replayed).toBe(true);
    expect(second.journalId).toBe(first.journalId);
    expect(ledger.getJournal("tenant-1")).toHaveLength(1);
  });

  it("detects replay mismatch and recovers from journal", () => {
    const ledger = new LedgerService();
    ledger.postTransaction("tenant-1", {
      externalId: "tx-3",
      description: "fee booking",
      currency: "USD",
      lines: [
        { accountId: "income.fees", side: "credit", amount: 20 },
        { accountId: "asset.cash", side: "debit", amount: 20 },
      ],
    });

    ledger.overrideBalance("tenant-1", "asset.cash", 9999);
    const mismatch = ledger.verifyReplay("tenant-1");
    expect(mismatch.matches).toBe(false);

    ledger.recoverFromJournal("tenant-1");
    const recovered = ledger.verifyReplay("tenant-1");
    expect(recovered.matches).toBe(true);
  });
});
