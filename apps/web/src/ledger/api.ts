export type LedgerBalanceResponse = {
  balances: Record<string, number>;
};

export type LedgerReconcileResponse = {
  balanced: boolean;
  totalDebits: number;
  totalCredits: number;
};

export type LedgerJournalLine = {
  accountId: string;
  side: "debit" | "credit";
  amount: number;
};

export type LedgerJournalRecord = {
  journalId: string;
  externalId: string;
  description: string;
  currency: string;
  postedAt: string;
  previousHash: string;
  hash: string;
  lines: LedgerJournalLine[];
};

export type LedgerJournalResponse = {
  journal: LedgerJournalRecord[];
};

const gatewayBase = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "http://localhost:4200";

async function request<T>(path: string, tenantId: string): Promise<T> {
  const response = await fetch(`${gatewayBase}/ledger${path}`, {
    headers: {
      "x-tenant-id": tenantId,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `ledger_request_failed_${response.status}`);
  }

  return (await response.json()) as T;
}

export function fetchBalances(tenantId: string) {
  return request<LedgerBalanceResponse>("/balances", tenantId);
}

export function fetchReconciliation(tenantId: string) {
  return request<LedgerReconcileResponse>("/reconcile", tenantId);
}

export function fetchJournal(tenantId: string) {
  return request<LedgerJournalResponse>("/journal", tenantId);
}
