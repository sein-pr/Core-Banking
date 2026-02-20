import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "gateway" });
});

app.use(
  "/iam",
  createProxyMiddleware({
    target: process.env.IAM_URL ?? "http://localhost:4000",
    changeOrigin: true,
    pathRewrite: { "^/iam": "" },
  })
);

app.use(
  "/tenants",
  createProxyMiddleware({
    target: process.env.TENANT_URL ?? "http://localhost:4100",
    changeOrigin: true,
    pathRewrite: { "^/tenants": "" },
  })
);

app.use(
  "/cif",
  createProxyMiddleware({
    target: process.env.CIF_URL ?? "http://localhost:4300",
    changeOrigin: true,
    pathRewrite: { "^/cif": "" },
  })
);

app.use(
  "/ledger",
  createProxyMiddleware({
    target: process.env.LEDGER_URL ?? "http://localhost:4400",
    changeOrigin: true,
    pathRewrite: { "^/ledger": "" },
  })
);

app.listen(process.env.PORT ?? 4200, () => {
  console.log(
    JSON.stringify({
      level: "info",
      event: "gateway_started",
      port: process.env.PORT ?? 4200,
    })
  );
});
