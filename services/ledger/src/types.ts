export type PostingLine = {
  accountId: string;
  side: "debit" | "credit";
  amount: number;
};

export type TransactionInput = {
  externalId: string;
  description: string;
  currency: string;
  lines: PostingLine[];
};

export type JournalRecord = {
  journalId: string;
  tenantId: string;
  externalId: string;
  description: string;
  currency: string;
  lines: PostingLine[];
  postedAt: string;
  previousHash: string;
  hash: string;
};

export type PostResult = {
  journalId: string;
  replayed: boolean;
  postedAt: string;
};
