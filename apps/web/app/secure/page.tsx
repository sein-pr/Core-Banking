"use client";

import Link from "next/link";
import { Button, colors } from "@sm/ui";
import { useSession } from "../../src/auth/use-session";

export default function SecurePage() {
  const { session, signOut } = useSession();

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Workspace</h1>
      <div
        style={{
          marginTop: "1rem",
          padding: "1rem",
          background: colors.base[100],
          borderRadius: "12px",
        }}
      >
        {session ? (
          <>
            <p>Signed in as tenant: {session.tenantId}</p>
            <p>Roles: {session.roles.join(", ")}</p>
            <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <Link href="/secure/ledger">
                <Button label="Open ledger dashboard" />
              </Link>
            </div>
            <Button label="Sign out" onClick={signOut} />
          </>
        ) : (
          <p>No active session. Go to /login to sign in.</p>
        )}
      </div>
    </main>
  );
}
