import { describe, expect, it } from "vitest";
import { buildToken } from "./token";
import jwt from "jsonwebtoken";

describe("buildToken", () => {
  it("encodes tenant and roles", () => {
    const token = buildToken({
      subject: "user-1",
      tenantId: "tenant-1",
      roles: ["admin"],
    });

    const decoded = jwt.decode(token) as { tenant_id: string; roles: string[] };
    expect(decoded.tenant_id).toBe("tenant-1");
    expect(decoded.roles).toEqual(["admin"]);
  });
});
