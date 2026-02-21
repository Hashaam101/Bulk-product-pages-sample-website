/**
 * Token utilities using Web Crypto API.
 * Compatible with both Edge runtime (middleware) and Node.js (API routes).
 */

const COOKIE_NAME = 'admin_session';
const UI_COOKIE_NAME = 'admin_ui';
const TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export { COOKIE_NAME, UI_COOKIE_NAME, TOKEN_MAX_AGE_SECONDS };

function getSecret(): string {
  return process.env.AUTH_SECRET || 'default-secret-change-this';
}

async function importKey(secret: string, usage: 'sign' | 'verify') {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    [usage]
  );
}

function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBuf(hex: string): ArrayBuffer {
  const pairs = hex.match(/.{1,2}/g);
  if (!pairs) return new ArrayBuffer(0);
  const arr = new Uint8Array(pairs.map((b) => parseInt(b, 16)));
  return arr.buffer as ArrayBuffer;
}

export async function createToken(username: string): Promise<string> {
  const payload = btoa(JSON.stringify({ u: username, t: Date.now() }));
  const key = await importKey(getSecret(), 'sign');
  const sigBuf = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${bufToHex(sigBuf)}`;
}

export async function verifyToken(token: string): Promise<string | null> {
  try {
    const dot = token.lastIndexOf('.');
    if (dot === -1) return null;
    const payload = token.slice(0, dot);
    const sig = token.slice(dot + 1);

    const key = await importKey(getSecret(), 'verify');
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      hexToBuf(sig),
      new TextEncoder().encode(payload)
    );
    if (!valid) return null;

    const data = JSON.parse(atob(payload)) as { u: string; t: number };
    if (Date.now() - data.t > TOKEN_MAX_AGE_SECONDS * 1000) return null;
    return data.u;
  } catch {
    return null;
  }
}
