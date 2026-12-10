/**
 * One-password admin. The session cookie is `<expiry>.<hmac>`, signed with a
 * key derived from SESSION_SECRET *and* ADMIN_PASSWORD, so changing the
 * password in Vercel signs every device out.
 *
 * Uses Web Crypto only, so it runs in both the proxy and server code.
 */
export const SESSION_COOKIE = "rfd_admin";
export const SESSION_DAYS = 30;

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Uint8Array<ArrayBuffer> {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(): Promise<CryptoKey | null> {
  const secret = process.env.SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) return null;
  return crypto.subtle.importKey(
    "raw",
    enc.encode(`${secret}|${password}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createSessionToken(): Promise<string> {
  const key = await hmacKey();
  if (!key) throw new Error("ADMIN_PASSWORD and SESSION_SECRET must be set");
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`v1.${exp}`));
  return `${exp}.${b64url(sig)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || exp < Date.now()) return false;
  const key = await hmacKey();
  if (!key) return false;
  try {
    return await crypto.subtle.verify("HMAC", key, fromB64url(sig), enc.encode(`v1.${exp}`));
  } catch {
    return false;
  }
}

/** Constant-time password check: compare HMACs, never the raw strings. */
export async function passwordMatches(attempt: string): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode("rfd-password-check"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const [a, b] = await Promise.all([
    crypto.subtle.sign("HMAC", key, enc.encode(attempt.trim().toLowerCase())),
    crypto.subtle.sign("HMAC", key, enc.encode(password.trim().toLowerCase())),
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
