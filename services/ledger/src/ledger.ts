import crypto from "crypto";
import type { JournalRecord, PostResult, PostingLine, TransactionInput } from "./types";

type TenantState = {
  balances: Map<string, number>;
  journal: JournalRecord[];
  externalIndex: Map<string, string>;
};

export class LedgerService {
  private readonly stateByTenant = new Map<string, TenantState>();

  postTransaction(tenantId: string, tx: TransactionInput): PostResult {
    this.validateTransaction(tx);

    const state = this.getOrCreateState(tenantId);
    const existingJournalId = state.externalIndex.get(tx.externalId);
    if (existingJournalId) {
      const existing = state.journal.find((item) => item.journalId === existingJournalId)!;
      return {
        journalId: existing.journalId,
        replayed: true,
        postedAt: existing.postedAt,
      };
    }

    const previousHash = state.journal.length > 0 ? state.journal[state.journal.length - 1].hash : "GENESIS";
    const postedAt = new Date().toISOString();
    const journalId = `jrn_${crypto.randomUUID()}`;

    const payload = {
      journalId,
      tenantId,
      externalId: tx.externalId,
      description: tx.description,
      currency: tx.currency,
      lines: tx.lines,
      postedAt,
      previousHash,
    };

    const hash = this.hash(payload);

    const record: JournalRecord = {
      ...payload,
      hash,
    };

    state.journal.push(record);
    state.externalIndex.set(tx.externalId, journalId);

    this.applyLines(state.balances, tx.lines);

    return {
      journalId,
      replayed: false,
      postedAt,
    };
  }

  getBalances(tenantId: string): Record<string, number> {
    const state = this.getOrCreateState(tenantId);
    return Object.fromEntries(state.balances.entries());
  }

  getJournal(tenantId: string): JournalRecord[] {
    return [...this.getOrCreateState(tenantId).journal];
  }

  reconcile(tenantId: string): { balanced: boolean; totalDebits: number; totalCredits: number } {
    const journal = this.getJournal(tenantId);
    const totalDebits = journal
      .flatMap((item) => item.lines)
      .filter((line) => line.side === "debit")
      .reduce((sum, line) => sum + line.amount, 0);

    const totalCredits = journal
      .flatMap((item) => item.lines)
      .filter((line) => line.side === "credit")
      .reduce((sum, line) => sum + line.amount, 0);

    return {
      balanced: Math.abs(totalDebits - totalCredits) < 0.000001,
      totalDebits,
      totalCredits,
    };
  }

  verifyReplay(tenantId: string): { matches: boolean; replayBalances: Record<string, number> } {
    const state = this.getOrCreateState(tenantId);
    const replayBalances = new Map<string, number>();

    for (const record of state.journal) {
      this.applyLines(replayBalances, record.lines);
    }

    const current = Object.fromEntries(state.balances.entries());
    const replay = Object.fromEntries(replayBalances.entries());

    return {
      matches: JSON.stringify(current) === JSON.stringify(replay),
      replayBalances: replay,
    };
  }

  recoverFromJournal(tenantId: string): { recovered: boolean } {
    const state = this.getOrCreateState(tenantId);
    const replayBalances = new Map<string, number>();
    for (const record of state.journal) {
      this.applyLines(replayBalances, record.lines);
    }
    state.balances = replayBalances;
    return { recovered: true };
  }

  overrideBalance(tenantId: string, accountId: string, amount: number) {
    const state = this.getOrCreateState(tenantId);
    state.balances.set(accountId, amount);
  }

  private validateTransaction(tx: TransactionInput) {
    if (!tx.externalId || !tx.currency || tx.lines.length < 2) {
      throw new Error("invalid_transaction_payload");
    }

    const hasInvalidLine = tx.lines.some((line) => !line.accountId || line.amount <= 0);
    if (hasInvalidLine) {
      throw new Error("invalid_posting_lines");
    }

    const debits = tx.lines
      .filter((line) => line.side === "debit")
      .reduce((sum, line) => sum + line.amount, 0);

    const credits = tx.lines
      .filter((line) => line.side === "credit")
      .reduce((sum, line) => sum + line.amount, 0);

    if (Math.abs(debits - credits) > 0.000001) {
      throw new Error("unbalanced_transaction");
    }
  }

  private applyLines(balances: Map<string, number>, lines: PostingLine[]) {
    for (const line of lines) {
      const current = balances.get(line.accountId) ?? 0;
      const next = line.side === "debit" ? current + line.amount : current - line.amount;
      balances.set(line.accountId, Number(next.toFixed(2)));
    }
  }

  private hash(payload: Omit<JournalRecord, "hash">) {
    return crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  }

  private getOrCreateState(tenantId: string): TenantState {
    let state = this.stateByTenant.get(tenantId);
    if (!state) {
      state = {
        balances: new Map<string, number>(),
        journal: [],
        externalIndex: new Map<string, string>(),
      };
      this.stateByTenant.set(tenantId, state);
    }
    return state;
  }
}
