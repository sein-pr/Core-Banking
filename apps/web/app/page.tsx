import Link from "next/link";
import { Button, colors } from "@sm/ui";

export default function HomePage() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h1>SM Banking Core Platform</h1>
      <p>Increment 0 foundation: authenticated shell and design system.</p>
      <div
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          background: colors.base[100],
          borderRadius: "12px",
        }}
      >
        <p>Tenants, IAM, and audit services are live in Increment 0.</p>
        <Link href="/login">
          <Button label="Launch workspace" />
        </Link>
      </div>
    </main>
  );
}
