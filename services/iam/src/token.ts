import jwt from "jsonwebtoken";

const issuer = process.env.JWT_ISSUER ?? "sm-banking";
const audience = process.env.JWT_AUDIENCE ?? "sm-banking-api";
const signingKey = process.env.JWT_SIGNING_KEY ?? "dev-secret";

export type TokenPayload = {
  subject: string;
  tenantId: string;
  roles: string[];
};

export function buildToken(payload: TokenPayload) {
  return jwt.sign(
    {
      sub: payload.subject,
      tenant_id: payload.tenantId,
      roles: payload.roles,
    },
    signingKey,
    {
      issuer,
      audience,
      expiresIn: "2h",
    }
  );
}
