// netlify/functions/_totp-2fa-core.mjs
// Zero-Dependency RFC 6238 Authenticator App 2FA (TOTP + AES-256-GCM + 8 Recovery Codes)
// Pure Node crypto — works with Google Authenticator, Apple Passwords, Authy, 1Password, Microsoft Authenticator.

import crypto from 'node:crypto';
import { getSupabaseEnv, FOUNDER_EMAIL } from './_preflight-core.mjs';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const TOTP_KV_SLUG = '__sys_vivace_totp_2fa';

const DEFAULT_TOTP_CONFIG = {
  enabled: false,
  encryptedSecret: null,
  pendingEncryptedSecret: null,
  recoveryCodeHashes: [],
  lastUsedStep: null,
  enabledAt: null,
  updatedAt: new Date(0).toISOString(),
};

function getEncryptionKey() {
  const seed =
    process.env.TOTP_ENCRYPTION_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.AUTH_SECRET ||
    'ismoringa-fallback-dev-seed';
  return crypto.createHash('sha256').update(`is_totp_v1::${seed}`).digest();
}

export function encryptTotpSecret(plainSecret) {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(String(plainSecret), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}.${tag.toString('hex')}.${enc.toString('hex')}`;
}

export function decryptTotpSecret(payload) {
  if (!payload || typeof payload !== 'string') return null;
  const parts = payload.split('.');
  if (parts.length !== 3) return null;
  try {
    const key = getEncryptionKey();
    const iv = Buffer.from(parts[0], 'hex');
    const tag = Buffer.from(parts[1], 'hex');
    const enc = Buffer.from(parts[2], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export function base32Encode(buf) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

export function base32Decode(str) {
  const clean = String(str || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpSecret() {
  return base32Encode(crypto.randomBytes(20));
}

export function buildOtpAuthUri({ secret, accountName = FOUNDER_EMAIL, issuer = 'I.S. Moringa Founder OS' }) {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}`;
  return `otpauth://totp/${label}?secret=${encodeURIComponent(secret)}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

function generateHotpCode(secretBase32, counter) {
  const key = base32Decode(secretBase32);
  const counterBuf = Buffer.alloc(8);
  const hi = Math.floor(counter / 0x100000000);
  const lo = counter >>> 0;
  counterBuf.writeUInt32BE(hi, 0);
  counterBuf.writeUInt32BE(lo, 4);

  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binCode =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binCode % 1_000_000).padStart(6, '0');
}

function safeDigestEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function verifyTotpCodeWithStep(secretBase32, rawCode, lastUsedStep = null, windowSteps = 1) {
  const clean = String(rawCode || '').replace(/[\s-]+/g, '').trim();
  if (!/^\d{6}$/.test(clean)) return { valid: false, matchedStep: null };
  const stepNow = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    const candidateStep = stepNow + delta;
    if (typeof lastUsedStep === 'number' && candidateStep <= lastUsedStep) continue;
    const expected = generateHotpCode(secretBase32, candidateStep);
    if (safeDigestEqual(expected, clean)) {
      return { valid: true, matchedStep: candidateStep };
    }
  }
  return { valid: false, matchedStep: null };
}

export function generateRecoveryCodes(count = 8) {
  const plainCodes = [];
  const hashedCodes = [];
  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(4).toString('hex').toUpperCase();
    const formatted = `${raw.slice(0, 4)}-${raw.slice(4, 8)}`;
    plainCodes.push(formatted);
    hashedCodes.push(crypto.createHash('sha256').update(raw).digest('hex'));
  }
  return { plainCodes, hashedCodes };
}

export function consumeRecoveryCode(storedHashes, rawCode) {
  const hashes = Array.isArray(storedHashes) ? storedHashes : [];
  const norm = String(rawCode || '').toUpperCase().replace(/[^A-F0-9]/g, '');
  if (norm.length !== 8) {
    return { matched: false, remainingHashes: hashes };
  }
  const candidateHash = crypto.createHash('sha256').update(norm).digest('hex');
  let matchedIndex = -1;
  for (let i = 0; i < hashes.length; i++) {
    if (safeDigestEqual(hashes[i], candidateHash)) {
      matchedIndex = i;
      break;
    }
  }
  if (matchedIndex === -1) {
    return { matched: false, remainingHashes: hashes };
  }
  return {
    matched: true,
    remainingHashes: hashes.filter((_, idx) => idx !== matchedIndex),
  };
}

export async function loadVivaceTotpConfig() {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  if (!supaUrl || !serviceKey) return { ...DEFAULT_TOTP_CONFIG };
  try {
    const res = await fetch(
      `${supaUrl}/rest/v1/qr_links?slug=eq.${TOTP_KV_SLUG}&select=destination_url&limit=1`,
      {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return { ...DEFAULT_TOTP_CONFIG };
    const rows = await res.json();
    const raw = rows?.[0]?.destination_url;
    if (!raw) return { ...DEFAULT_TOTP_CONFIG };
    return { ...DEFAULT_TOTP_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_TOTP_CONFIG };
  }
}

export async function saveVivaceTotpConfig(nextConfig) {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  if (!supaUrl || !serviceKey) return false;
  const payload = {
    ...DEFAULT_TOTP_CONFIG,
    ...nextConfig,
    updatedAt: new Date().toISOString(),
  };
  try {
    const res = await fetch(`${supaUrl}/rest/v1/qr_links`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        slug: TOTP_KV_SLUG,
        destination_url: JSON.stringify(payload),
        is_active: false,
      }),
      signal: AbortSignal.timeout(4500),
    });
    return res.ok;
  } catch {
    return false;
  }
}
