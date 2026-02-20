import { describe, expect, it } from "vitest";
import { ensureTenantPolicy } from "./policy";

const makeResponse = () => {
  const res: any = {
    statusCode: 200,
    payload: null,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.payload = payload;
      return this;
    },
  };
  return res;
};

describe("ensureTenantPolicy", () => {
  it("rejects missing fields", () => {
    const req: any = { body: {} };
    const res = makeResponse();
    let nextCalled = false;
    ensureTenantPolicy(req, res, () => {
      nextCalled = true;
    });
    expect(res.statusCode).toBe(400);
    expect(nextCalled).toBe(false);
  });

  it("accepts valid tenant payload", () => {
    const req: any = { body: { name: "Acme", region: "EU" } };
    const res = makeResponse();
    let nextCalled = false;
    ensureTenantPolicy(req, res, () => {
      nextCalled = true;
    });
    expect(res.statusCode).toBe(200);
    expect(nextCalled).toBe(true);
  });
});
