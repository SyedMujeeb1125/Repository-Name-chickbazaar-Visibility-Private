import crypto from "crypto";
import { cookies } from "next/headers";
import type { CrmRole, CrmSessionPayload } from "@/lib/crm-roles";

export {
  ROLE_META,
  getRoleDashboardPath,
  type CrmRole,
  type CrmSessionPayload,
} from "@/lib/crm-roles";

export const crmCookieName = "chickbazaar_crm";
const CRM_SESSION_DAYS = 14;

function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET environment variable is not configured.");
  }
  return secret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(encoded: string): string {
  return crypto.createHmac("sha256", getSecret()).update(encoded).digest("hex");
}

export function createCrmToken(payload: Omit<CrmSessionPayload, "exp">): string {
  const full: CrmSessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + CRM_SESSION_DAYS * 24 * 60 * 60,
  };
  const encoded = Buffer.from(JSON.stringify(full)).toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifyCrmToken(token?: string): CrmSessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  const expected = signPayload(encoded);

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as CrmSessionPayload;

    if (!payload.sub || !payload.role || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getCrmSession(): Promise<CrmSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(crmCookieName)?.value;
  return verifyCrmToken(token);
}

export function crmCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: CRM_SESSION_DAYS * 24 * 60 * 60,
  };
}
