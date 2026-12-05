import { createRemoteJWKSet, jwtVerify } from "jose";

type AccessConfig = {
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
};

export async function getAccessIdentity(request: Request, runtimeEnv: unknown): Promise<string | null> {
  const config = runtimeEnv as AccessConfig;
  const rawDomain = config.CF_ACCESS_TEAM_DOMAIN?.replace(/\/$/, "");
  const audience = config.CF_ACCESS_AUD;
  const token = request.headers.get("cf-access-jwt-assertion");
  if (!rawDomain || !audience || !token) return null;

  try {
    const issuer = rawDomain.startsWith("https://") ? rawDomain : `https://${rawDomain}`;
    const jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    const { payload } = await jwtVerify(token, jwks, { issuer, audience });
    const email = payload.email;
    return typeof email === "string" && email.includes("@") ? email.toLowerCase() : null;
  } catch {
    return null;
  }
}
