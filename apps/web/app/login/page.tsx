"use client";

import { useState } from "react";
import { Button, colors } from "@sm/ui";
import { useSession } from "../../src/auth/use-session";

export default function LoginPage() {
  const { signIn } = useSession();
  const [subject, setSubject] = useState("demo.user");
  const [tenantId, setTenantId] = useState("tenant-001");

  const handleLogin = () => {
    signIn({ token: "demo-token", tenantId, roles: ["admin"] });
    window.location.href = "/secure";
  };

  return (
    <main style={{ padding: "2rem" }}>
      <h1>Sign in</h1>
      <div style={{ marginTop: "1rem", maxWidth: 360 }}>
        <label style={{ display: "block", marginBottom: "0.5rem" }}>
          User
        </label>
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          style={{ width: "100%", padding: "0.6rem", marginBottom: "1rem" }}
        />
        <label style={{ display: "block", marginBottom: "0.5rem" }}>
          Tenant
        </label>
        <input
          value={tenantId}
          onChange={(event) => setTenantId(event.target.value)}
          style={{ width: "100%", padding: "0.6rem" }}
        />
        <div
          style={{
            marginTop: "1rem",
            padding: "1rem",
            background: colors.base[100],
            borderRadius: "12px",
          }}
        >
          <p style={{ marginTop: 0 }}>
            Demo login stores a local session for Increment 0.
          </p>
          <Button label="Sign in" onClick={handleLogin} />
        </div>
      </div>
    </main>
  );
}
