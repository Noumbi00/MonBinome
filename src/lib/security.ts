import crypto from "crypto";

export function normalizeMatricule(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase()
    .trim();
}

export function normalizeGroup(input: string | number): number | null {
  const cleaned = String(input).replace(/[^\d]/g, "");
  if (!cleaned) return null;
  const num = Number.parseInt(cleaned, 10);
  if (!Number.isFinite(num) || num < 1 || num > 9999) return null;
  return num;
}

const TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

function getSecret(): string {
  if (process.env.HMAC_SECRET && process.env.HMAC_SECRET.length >= 16) {
    return process.env.HMAC_SECRET;
  }
  const g = globalThis as typeof globalThis & { __binomeHmacFallback?: string };
  if (!g.__binomeHmacFallback) {
    g.__binomeHmacFallback = crypto.randomBytes(32).toString("hex");
  }
  return g.__binomeHmacFallback;
}

export interface WhatsAppTokenPayload {
  g: number; // group
  m: string | null; // requester normalized matricule (null if group-only search)
  p: string; // target member internal id
  exp: number; // expiry epoch ms
}

export function signWhatsAppToken(
  group: number,
  requesterMatricule: string | null,
  targetMemberId: string
): string {
  const payload: WhatsAppTokenPayload = {
    g: group,
    m: requesterMatricule ? normalizeMatricule(requesterMatricule) : null,
    p: targetMemberId,
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifyWhatsAppToken(
  token: string
): WhatsAppTokenPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(body)
    .digest("base64url");

  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as WhatsAppTokenPayload;
    if (
      !parsed ||
      typeof parsed.g !== "number" ||
      (parsed.m !== null && typeof parsed.m !== "string") ||
      typeof parsed.p !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "local";
}

export function digitsOnlyPhone(phone: string): string {
  return phone.replace(/\D/g, "");
}
