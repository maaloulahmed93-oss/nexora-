import crypto from 'crypto';
import type { NextRequest, NextResponse } from 'next/server';

const ADMIN_COOKIE_NAME = 'maxxstram_admin_session';
const CLIENT_COOKIE_NAME = 'maxxstram_client_session';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecretKey(): Buffer {
  const raw =
    process.env.AUTH_SECRET ||
    process.env.ADMIN_SECRET ||
    process.env.MONGODB_URI ||
    'maxxstram-local-dev-secret-change-in-prod';
  return crypto.createHash('sha256').update(raw, 'utf8').digest();
}

export function getAdminCredentials(): { username: string; password: string } {
  return {
    username: (process.env.ADMIN_USERNAME || 'Amink').trim(),
    password: (process.env.ADMIN_PASSWORD || '51500').trim(),
  };
}

function safeTimingEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const expected = getAdminCredentials();
  return (
    safeTimingEqual(username.trim(), expected.username) &&
    safeTimingEqual(password.trim(), expected.password)
  );
}

interface SessionPayload {
  role: 'admin' | 'client';
  email?: string;
  exp: number;
}

function signPayload(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSecretKey())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSecretKey())
    .update(data)
    .digest('base64url');

  if (!safeTimingEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(data, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp <= Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: Math.floor(SESSION_TTL_MS / 1000),
};

export function setAdminSessionCookie(response: NextResponse): void {
  const token = signPayload({
    role: 'admin',
    exp: Date.now() + SESSION_TTL_MS,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, token, COOKIE_OPTIONS);
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });
}

export function isAdminAuthenticated(request: NextRequest): boolean {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const payload = verifyToken(token);
  return payload?.role === 'admin';
}

export function setClientSessionCookie(
  response: NextResponse,
  email: string
): void {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return;
  const token = signPayload({
    role: 'client',
    email: cleanEmail,
    exp: Date.now() + SESSION_TTL_MS,
  });
  response.cookies.set(CLIENT_COOKIE_NAME, token, COOKIE_OPTIONS);
}

export function clearClientSessionCookie(response: NextResponse): void {
  response.cookies.set(CLIENT_COOKIE_NAME, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });
}

export function getAuthenticatedClientEmail(
  request: NextRequest
): string | null {
  const token = request.cookies.get(CLIENT_COOKIE_NAME)?.value;
  const payload = verifyToken(token);
  if (payload?.role !== 'client' || !payload.email) return null;
  return payload.email.trim().toLowerCase();
}

export function isAdminOrMatchingClient(
  request: NextRequest,
  targetEmail?: string | null
): boolean {
  if (isAdminAuthenticated(request)) return true;
  if (!targetEmail) return false;
  const clientEmail = getAuthenticatedClientEmail(request);
  return Boolean(clientEmail && clientEmail === targetEmail.trim().toLowerCase());
}

// ---------- Password Hashing (scrypt) ----------

export function hashPassword(plain: string): string {
  if (!plain) return '';
  if (plain.startsWith('scrypt$')) return plain;
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  if (!stored) return false;
  if (!stored.startsWith('scrypt$')) {
    return safeTimingEqual(plain, stored);
  }
  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derivedHex = crypto.scryptSync(plain, salt, 64).toString('hex');
    return safeTimingEqual(derivedHex, expectedHex);
  } catch {
    return false;
  }
}

// ---------- AES-256-GCM Encryption at Rest for Codes, Guides & Chats ----------

const ENC_PREFIX = 'enc$v1$';

export function encryptSecretText(plain?: string): string | undefined {
  if (plain === undefined || plain === null) return undefined;
  if (plain === '' || plain.startsWith(ENC_PREFIX)) return plain;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getSecretKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plain, 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('base64url')}$${tag.toString('base64url')}$${encrypted.toString('base64url')}`;
}

export function decryptSecretText(value?: string): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (!value.startsWith(ENC_PREFIX)) return value;
  const rest = value.slice(ENC_PREFIX.length);
  const parts = rest.split('$');
  if (parts.length !== 3) return '';
  const [ivB64, tagB64, cipherB64] = parts;
  if (!ivB64 || !tagB64 || !cipherB64) return '';
  try {
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(cipherB64, 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getSecretKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return decrypted.toString('utf8');
  } catch {
    return '';
  }
}
