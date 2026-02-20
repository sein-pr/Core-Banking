"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { Button, colors } from "@sm/ui";
import { useSession } from "../../../src/auth/use-session";
import {
  fetchBalances,
  fetchJournal,
  fetchReconciliation,
  type LedgerJournalRecord,
} from "../../../src/ledger/api";

type DashboardState = {
  loading: boolean;
  error: string | null;
  balances: Record<string, number>;
  journal: LedgerJournalRecord[];
  reconciliation: {
    balanced: boolean;
    totalDebits: number;
    totalCredits: number;
  } | null;
};

const initialState: DashboardState = {
  loading: false,
  error: null,
  balances: {},
  journal: [],
  reconciliation: null,
};

export default function LedgerDashboardPage() {
  const { session } = useSession();
  const [state, setState] = useState<DashboardState>(initialState);

  const sortedBalances = useMemo(
    () => Object.entries(state.balances).sort((a, b) => a[0].localeCompare(b[0])),
    [state.balances]
  );

  const load = useCallback(async () => {
    if (!session) return;

    setState((current) => ({ ...current, loading: true, error: null }));

    try {
      const [balances, reconciliation, journal] = await Promise.all([
        fetchBalances(session.tenantId),
        fetchReconciliation(session.tenantId),
        fetchJournal(session.tenantId),
      ]);

      setState({
        loading: false,
        error: null,
        balances: balances.balances,
        reconciliation,
        journal: journal.journal,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setState((current) => ({ ...current, loading: false, error: message }));
    }
  }, [session]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, [load]);

  return (
    <main style={{ padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0 }}>Ledger Dashboard</h1>
          <p style={{ margin: "0.25rem 0 0", color: colors.text.secondary }}>
            Real-time balances, reconciliation, and immutable journal audit trail.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <Link href="/secure">
            <Button label="Back to workspace" />
          </Link>
          <Button label={state.loading ? "Refreshing..." : "Refresh"} onClick={load} />
        </div>
      </div>

      {!session && (
        <section style={{ marginTop: "1rem", background: colors.base[100], padding: "1rem", borderRadius: "12px" }}>
          <p style={{ margin: 0 }}>No session found. Sign in first at `/login`.</p>
        </section>
      )}

      {session && state.error && (
        <section
          style={{
            marginTop: "1rem",
            background: "#ffe7e7",
            border: "1px solid #f2b8b8",
            color: "#7f1d1d",
            padding: "0.9rem",
            borderRadius: "12px",
          }}
        >
          <strong>Failed to load ledger data</strong>
          <p style={{ margin: "0.4rem 0 0" }}>{state.error}</p>
        </section>
      )}

      <section
        style={{
          marginTop: "1rem",
          padding: "1rem",
          borderRadius: "12px",
          background: colors.base[100],
          border: "1px solid #D7DEE7",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Reconciliation</h2>
        {state.reconciliation ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
            <MetricCard label="Balanced" value={state.reconciliation.balanced ? "Yes" : "No"} />
            <MetricCard label="Total Debits" value={String(state.reconciliation.totalDebits)} />
            <MetricCard label="Total Credits" value={String(state.reconciliation.totalCredits)} />
          </div>
        ) : (
          <p style={{ margin: 0 }}>No reconciliation data yet.</p>
        )}
      </section>

      <section
        style={{
          marginTop: "1rem",
          padding: "1rem",
          borderRadius: "12px",
          background: colors.base[100],
          border: "1px solid #D7DEE7",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Balances</h2>
        {sortedBalances.length === 0 ? (
          <p style={{ margin: 0 }}>No balances posted.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={thStyle}>Account</th>
                <th style={thStyle}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {sortedBalances.map(([accountId, amount]) => (
                <tr key={accountId}>
                  <td style={tdStyle}>{accountId}</td>
                  <td style={tdStyle}>{amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section
        style={{
          marginTop: "1rem",
          padding: "1rem",
          borderRadius: "12px",
          background: colors.base[100],
          border: "1px solid #D7DEE7",
        }}
      >
        <h2 style={{ marginTop: 0 }}>Audit Journal</h2>
        {state.journal.length === 0 ? (
          <p style={{ margin: 0 }}>No journal entries available.</p>
        ) : (
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {state.journal.map((entry) => (
              <article key={entry.journalId} style={{ background: "#fff", border: "1px solid #D7DEE7", borderRadius: "10px", padding: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                  <strong>{entry.description}</strong>
                  <span>{new Date(entry.postedAt).toLocaleString()}</span>
                </div>
                <p style={{ margin: "0.4rem 0", color: colors.text.secondary }}>External ID: {entry.externalId}</p>
                <p style={{ margin: "0.2rem 0", fontFamily: "monospace", fontSize: "0.78rem" }}>
                  Hash: {entry.hash}
                </p>
                <p style={{ margin: "0.2rem 0", fontFamily: "monospace", fontSize: "0.78rem" }}>
                  Prev: {entry.previousHash}
                </p>
                <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "0.5rem" }}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Line Account</th>
                      <th style={thStyle}>Side</th>
                      <th style={thStyle}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entry.lines.map((line, idx) => (
                      <tr key={`${entry.journalId}-${idx}`}>
                        <td style={tdStyle}>{line.accountId}</td>
                        <td style={tdStyle}>{line.side}</td>
                        <td style={tdStyle}>{line.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #D7DEE7", borderRadius: "8px", padding: "0.75rem" }}>
      <p style={{ margin: 0, color: colors.text.secondary, fontSize: "0.85rem" }}>{label}</p>
      <p style={{ margin: "0.35rem 0 0", fontSize: "1.1rem", fontWeight: 600 }}>{value}</p>
    </div>
  );
}

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: "0.5rem",
  borderBottom: "1px solid #D7DEE7",
  background: "#DCEBFF",
};

const tdStyle: CSSProperties = {
  textAlign: "left",
  padding: "0.5rem",
  borderBottom: "1px solid #E7EBF0",
};
