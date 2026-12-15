// netlify/functions/_security-guardian.mjs
// I.S. Ecosystem Auto-Triggered Security Guardian (Seals S12, S13, S14 + Trigger C Runtime Self-Defense)
import crypto from 'node:crypto';

const rateBuckets = new Map();
const authFailureBuckets = new Map();
const pinGuardBuckets = new Map();
const PIN_GUARD_MAX_ENTRIES = 2000;
const PIN_GUARD_WINDOW_MS = 15 * 60 * 1000;
const PIN_GUARD_MAX_ATTEMPTS = 5;

export function getClientIp(request) {
  return (
    request.headers.get('x-nf-client-connection-ip') ||
    request.headers.get('cf-connecting-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'unknown'
  ).slice(0, 64);
}

// Seal S12: Constant-time SHA-256 secret comparison (never === or !==)
export function timingSafeSecretEqual(provided, expected) {
  if (!provided || !expected) return false;
  const hA = crypto.createHash('sha256').update(String(provided)).digest();
  const hB = crypto.createHash('sha256').update(String(expected)).digest();
  return crypto.timingSafeEqual(hA, hB);
}

// Seal S12 + Trigger C: Lightweight sliding-window IP rate limiter
export function checkRateLimit(bucketName, ip, maxHits = 20, windowMs = 5 * 60 * 1000) {
  const now = Date.now();
  const key = `${bucketName}:${ip || 'unknown'}`;
  const list = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxHits) {
    rateBuckets.set(key, list);
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - list[0])) / 1000));
    return { allowed: false, count: list.length, retryAfterSec };
  }
  list.push(now);
  rateBuckets.set(key, list);
  if (rateBuckets.size > 1000) {
    const firstKey = rateBuckets.keys().next().value;
    if (firstKey) rateBuckets.delete(firstKey);
  }
  return { allowed: true, count: list.length, retryAfterSec: 0 };
}

// Trigger C: Anomaly counter (>5 failed auth/bridge secret attempts in 5 min -> 429 + founder alert log)
export function recordAuthFailure(bucketName, ip) {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const key = `${bucketName}:${ip || 'unknown'}`;
  const list = (authFailureBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  list.push(now);
  authFailureBuckets.set(key, list);
  const blocked = list.length > 5;
  if (blocked) {
    console.warn(
      JSON.stringify({
        event: 'IS_SECURITY_ANOMALY_ALERT',
        bucket: bucketName,
        ip,
        failuresIn5Min: list.length,
        ts: new Date().toISOString(),
      })
    );
  }
  return { failures: list.length, blocked };
}

export function isAuthBlocked(bucketName, ip) {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  const key = `${bucketName}:${ip || 'unknown'}`;
  const list = (authFailureBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  return list.length > 5;
}

// Universal Partner / Owner PIN & TOTP Brute-Force Guard
// Max 5 failed attempts per 15 minutes per IP + handle (HTTP 429 cooldown), bounded Map (2,000-entry cap)
function pinGuardKey(ip, handle) {
  const cleanIp = String(ip || 'unknown').trim().slice(0, 64);
  const cleanHandle = String(handle || 'default').trim().toLowerCase().slice(0, 64);
  return `${cleanIp}::${cleanHandle}`;
}

export function checkPinBruteForce(ip, handle) {
  const now = Date.now();
  const key = pinGuardKey(ip, handle);
  const list = (pinGuardBuckets.get(key) || []).filter((ts) => now - ts < PIN_GUARD_WINDOW_MS);
  if (list.length === 0) {
    pinGuardBuckets.delete(key);
    return { allowed: true, attempts: 0, remaining: PIN_GUARD_MAX_ATTEMPTS, retryAfterSec: 0 };
  }
  pinGuardBuckets.set(key, list);
  if (list.length >= PIN_GUARD_MAX_ATTEMPTS) {
    const retryAfterSec = Math.max(1, Math.ceil((PIN_GUARD_WINDOW_MS - (now - list[0])) / 1000));
    return { allowed: false, attempts: list.length, remaining: 0, retryAfterSec };
  }
  return {
    allowed: true,
    attempts: list.length,
    remaining: Math.max(0, PIN_GUARD_MAX_ATTEMPTS - list.length),
    retryAfterSec: 0,
  };
}

export function recordPinFailure(ip, handle) {
  const now = Date.now();
  const key = pinGuardKey(ip, handle);
  const list = (pinGuardBuckets.get(key) || []).filter((ts) => now - ts < PIN_GUARD_WINDOW_MS);
  list.push(now);
  pinGuardBuckets.set(key, list);
  if (pinGuardBuckets.size > PIN_GUARD_MAX_ENTRIES) {
    const oldestKey = pinGuardBuckets.keys().next().value;
    if (oldestKey) pinGuardBuckets.delete(oldestKey);
  }
  const blocked = list.length >= PIN_GUARD_MAX_ATTEMPTS;
  if (blocked) {
    console.warn(
      JSON.stringify({
        event: 'IS_PIN_BRUTE_FORCE_COOLDOWN',
        handle: String(handle || 'default').slice(0, 64),
        ip: String(ip || 'unknown').slice(0, 64),
        failuresIn15Min: list.length,
        ts: new Date().toISOString(),
      })
    );
  }
  return { attempts: list.length, blocked };
}

export function clearPinFailures(ip, handle) {
  pinGuardBuckets.delete(pinGuardKey(ip, handle));
}

// Seal S13: Strict HTML escaping & HTTP(S)-only URL validation
export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isValidHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (trimmed.length > 1024) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeUtmQuery(searchStr) {
  if (!searchStr || typeof searchStr !== 'string') return '';
  const allowedKeys = new Set([
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'ref',
    'source',
    'reality',
  ]);
  try {
    const src = new URLSearchParams(searchStr.replace(/^\?/, ''));
    const out = new URLSearchParams();
    for (const [k, v] of src.entries()) {
      const lk = k.toLowerCase();
      if (!allowedKeys.has(lk)) continue;
      const cleanVal = String(v || '').replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 64);
      if (cleanVal) out.set(lk, cleanVal);
    }
    const qs = out.toString();
    return qs ? `?${qs}` : '';
  } catch {
    return '';
  }
}

// Seal S14: Bounded Edge IP Geo extraction (<= 2048 bytes) + Anti-Cache-Poisoning headers
export function boundedExtractEdgeGeo(request) {
  let countryCode = '';
  let city = '';
  let region = '';
  try {
    const nfGeo = request.headers.get('x-nf-geo');
    if (nfGeo && nfGeo.length <= 2048) {
      const parsed = JSON.parse(Buffer.from(nfGeo, 'base64').toString('utf8'));
      countryCode = String(parsed?.country?.code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
      city = String(parsed?.city || '').trim().slice(0, 80);
      region = String(parsed?.subdivision?.name || parsed?.subdivision?.code || '').trim().slice(0, 80);
    }
  } catch {}
  if (!countryCode) {
    countryCode = String(request.headers.get('cf-ipcountry') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2);
  }
  if (!city) {
    city = String(request.headers.get('cf-ipcity') || '').trim().slice(0, 80);
  }
  if (!region) {
    region = String(request.headers.get('cf-region') || '').trim().slice(0, 80);
  }
  return { countryCode, city, region };
}

export function privateNoStoreHeaders(extra = {}) {
  return {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'private, no-store, max-age=0',
    Vary: 'CF-IPCountry, X-NF-Geo',
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Factory-Secret, X-Bridge-Secret',
    ...extra,
  };
}
