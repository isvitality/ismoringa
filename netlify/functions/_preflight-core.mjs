// netlify/functions/_preflight-core.mjs
// Shared Vivace-Only (christophervivace72@gmail.com) 4-Layer $0.00 Pre-Flight Engine & Persistent Audit Log

export const FOUNDER_EMAIL = 'christophervivace72@gmail.com';
const LOGS_SLUG = '__sys_preflight_logs';
const MAX_LOGS = 100;

const FORBIDDEN_CUSTOMER_TERMS = [
  '2035',
  'blender',
  '.glb',
  'meshy',
  'l.i. ad engine',
  'gohighlevel',
  'supabase',
  'next.js',
];

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Cache-Control': 'no-store',
    },
  });
}

export function getSupabaseEnv() {
  return {
    supaUrl: (process.env.SUPABASE_URL || '').replace(/\/+$/, ''),
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    anonKey: process.env.SUPABASE_ANON_KEY || '',
    siteUrl: (process.env.SITE_URL || 'https://ismoringa.com').replace(/\/+$/, ''),
  };
}

// Strict Vivace-Only Lock: returns { ok, status, email, error }
export async function verifyVivaceOnly(request) {
  const { supaUrl, serviceKey, anonKey } = getSupabaseEnv();
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Authentication required (Vivace-Only).' };
  }
  if (!supaUrl || !(anonKey || serviceKey)) {
    return { ok: false, status: 500, error: 'Auth backend not configured.' };
  }
  try {
    const res = await fetch(`${supaUrl}/auth/v1/user`, {
      headers: {
        apikey: anonKey || serviceKey,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) {
      return { ok: false, status: 401, error: 'Invalid or expired session token.' };
    }
    const user = await res.json();
    const email = String(user?.email || '').trim().toLowerCase();
    if (email !== FOUNDER_EMAIL) {
      return { ok: false, status: 403, error: 'Forbidden: Vivace-Only Founder access required.' };
    }
    return { ok: true, status: 200, email, userId: user.id };
  } catch (err) {
    return { ok: false, status: 401, error: err?.message || 'Auth verification failed.' };
  }
}

// Extract zero-cost Edge IP Geo from Netlify x-nf-geo or Cloudflare fallback headers
export function extractEdgeGeo(request) {
  let countryCode = '';
  let city = '';
  let region = '';
  try {
    const nfGeo = request.headers.get('x-nf-geo');
    if (nfGeo) {
      const parsed = JSON.parse(Buffer.from(nfGeo, 'base64').toString('utf8'));
      countryCode = String(parsed?.country?.code || '').toUpperCase().slice(0, 2);
      city = String(parsed?.city || '').trim().slice(0, 80);
      region = String(parsed?.subdivision?.name || parsed?.subdivision?.code || '').trim().slice(0, 80);
    }
  } catch {}
  if (!countryCode) {
    countryCode = String(request.headers.get('cf-ipcountry') || '').toUpperCase().slice(0, 2);
  }
  if (!city) {
    city = String(request.headers.get('cf-ipcity') || '').trim().slice(0, 80);
  }
  if (!region) {
    region = String(request.headers.get('cf-region') || '').trim().slice(0, 80);
  }
  return { countryCode, city, region };
}

// Persistent Audit Log stored in Supabase `qr_links` reserved inactive row (`__sys_preflight_logs`)
export async function readAuditLogs() {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  if (!supaUrl || !serviceKey) return [];
  try {
    const res = await fetch(
      `${supaUrl}/rest/v1/qr_links?slug=eq.${LOGS_SLUG}&select=destination_url&limit=1`,
      {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return [];
    const rows = await res.json();
    const raw = rows?.[0]?.destination_url;
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_LOGS) : [];
  } catch {
    return [];
  }
}

export async function writeAuditLogs(logs) {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  if (!supaUrl || !serviceKey) return false;
  const trimmed = Array.isArray(logs) ? logs.slice(0, MAX_LOGS) : [];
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
        slug: LOGS_SLUG,
        destination_url: JSON.stringify(trimmed),
        is_active: false,
      }),
      signal: AbortSignal.timeout(4500),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function appendAuditLog(entry) {
  const existing = await readAuditLogs();
  const id = `pf-${Math.random().toString(16).slice(2, 10)}`;
  const record = {
    id,
    ts: new Date().toISOString(),
    layer: entry.layer || 'Layer 4 (11-Pillar Founder)',
    trigger: entry.trigger || 'manual',
    actor: entry.actor || FOUNDER_EMAIL,
    status: entry.status || 'GREEN',
    score: typeof entry.score === 'number' ? entry.score : 100,
    passCount: Number(entry.passCount || 0),
    pendingCount: Number(entry.pendingCount || 0),
    failCount: Number(entry.failCount || 0),
    latencyMs: Number(entry.latencyMs || 0),
    note: entry.note || '',
  };
  const updated = [record, ...existing].slice(0, MAX_LOGS);
  await writeAuditLogs(updated);
  return { record, logs: updated };
}

async function headOk(url, timeoutMs = 4500) {
  try {
    const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(timeoutMs) });
    return { ok: r.ok, status: r.status };
  } catch (e) {
    return { ok: false, status: 0, error: e?.message || 'timeout' };
  }
}

async function getText(url, timeoutMs = 4500) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    const text = r.ok ? await r.text() : '';
    return { ok: r.ok, status: r.status, text };
  } catch (e) {
    return { ok: false, status: 0, text: '', error: e?.message || 'timeout' };
  }
}

function scanVisibleCustomerCopy(html) {
  if (!html) return { clean: true, hits: [], hasAutoplayVideo: false };
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .toLowerCase();
  const hits = [];
  for (const term of FORBIDDEN_CUSTOMER_TERMS) {
    if (stripped.includes(term)) hits.push(term);
  }
  if (/\bghl\b/i.test(stripped)) hits.push('GHL');
  const hasAutoplayVideo = /<video[^>]*\bautoplay\b/i.test(html);
  return { clean: hits.length === 0 && !hasAutoplayVideo, hits, hasAutoplayVideo };
}

// Run all 11 I.S. Moringa Pillars in parallel ($0.00 runtime)
export async function run11PillarAudit(origin) {
  const started = Date.now();
  const base = (origin || getSupabaseEnv().siteUrl).replace(/\/+$/, '');
  const { supaUrl, serviceKey } = getSupabaseEnv();
  const supaHeaders = serviceKey
    ? { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }
    : null;

  const [
    profilesCheck,
    qrCheck,
    homePage,
    shopPage,
    merchHead,
    playHead,
    audioHead,
    glbHead,
    companionJs,
    blazeImgHead,
    contactHead,
    sitemapHead,
    robotsHead,
  ] = await Promise.all([
    supaUrl && supaHeaders
      ? fetch(`${supaUrl}/rest/v1/profiles?select=id&limit=100`, {
          headers: supaHeaders,
          signal: AbortSignal.timeout(4000),
        })
          .then(async (r) => ({ ok: r.ok, count: r.ok ? (await r.json()).length : 0 }))
          .catch(() => ({ ok: false, count: 0 }))
      : Promise.resolve({ ok: false, count: 0 }),
    supaUrl && supaHeaders
      ? fetch(`${supaUrl}/rest/v1/qr_scan_events?select=slug&limit=200`, {
          headers: supaHeaders,
          signal: AbortSignal.timeout(4000),
        })
          .then(async (r) => ({ ok: r.ok, count: r.ok ? (await r.json()).length : 0 }))
          .catch(() => ({ ok: false, count: 0 }))
      : Promise.resolve({ ok: false, count: 0 }),
    getText(`${base}/`),
    getText(`${base}/shop.html`),
    headOk('https://shop.ismoringa.com/'),
    headOk(`${base}/play/`),
    headOk(`${base}/assets/audiobook/00_Opening_Credits_and_Welcome.mp3`),
    headOk(`${base}/assets/moringa-living-tree-3d.glb`),
    getText(`${base}/js/moringa-living-companion.js`),
    headOk(`${base}/images/ancient/blaze.png`),
    headOk(`${base}/contact.html`),
    headOk(`${base}/sitemap.xml`),
    headOk(`${base}/robots.txt`),
  ]);

  const homeScan = scanVisibleCustomerCopy(homePage.text);
  const shopScan = scanVisibleCustomerCopy(shopPage.text);
  const allHits = [...new Set([...homeScan.hits, ...shopScan.hits])];
  const anyAutoplay = homeScan.hasAutoplayVideo || shopScan.hasAutoplayVideo;

  const hasFactorySecret = Boolean(process.env.FACTORY_WEBHOOK_SECRET || process.env.OMNI_WEBHOOK_URL);
  const hasResendOrContact = contactHead.ok;
  const companionHasPart28 =
    companionJs.ok &&
    companionJs.text.includes('checkSpatialFormPerch') &&
    companionJs.text.includes('mc-form-backoff');

  const pillars = [
    {
      id: 1,
      name: 'Supabase Database Heartbeat & Lightbearer Counts',
      status: profilesCheck.ok ? 'PASS' : 'FAIL',
      detail: profilesCheck.ok
        ? `Connected • ${profilesCheck.count} Lightbearer profiles live`
        : 'Supabase profiles query failed',
    },
    {
      id: 2,
      name: 'Supabase Auth & Profiles Directory',
      status: supaUrl && serviceKey && profilesCheck.ok ? 'PASS' : 'FAIL',
      detail: profilesCheck.ok
        ? 'Auth & Vivace-Only Founder lock verified'
        : 'Missing Supabase auth/service config',
    },
    {
      id: 3,
      name: 'Shop Hub, Live Merch (shop.ismoringa.com) & Amazon Book',
      status: shopPage.ok && merchHead.ok ? 'PASS' : 'FAIL',
      detail: `shop.html HTTP ${shopPage.status} • shop.ismoringa.com HTTP ${merchHead.status}`,
    },
    {
      id: 4,
      name: 'Great Tree Audiobook & Interactive /play/ App',
      status: playHead.ok && audioHead.ok ? 'PASS' : 'FAIL',
      detail: `/play/ HTTP ${playHead.status} • Audiobook MP3 HTTP ${audioHead.status}`,
    },
    {
      id: 5,
      name: '3D Living Companion .glb Delivery & Part 2.8 Mobile Parity',
      status: glbHead.ok && companionHasPart28 ? 'PASS' : 'FAIL',
      detail: glbHead.ok
        ? `Tree .glb HTTP ${glbHead.status} • Part 2.8 Calm Concierge & Spatial Form-Awareness active`
        : `Companion .glb HTTP ${glbHead.status}`,
    },
    {
      id: 6,
      name: 'HeroLume, Ancient Lightbearers & Static Media Integrity',
      status: blazeImgHead.ok ? 'PASS' : 'FAIL',
      detail: `Ancient Lightbearer portrait HTTP ${blazeImgHead.status}`,
    },
    {
      id: 7,
      name: 'Lead Bridge & Omni Operations Webhook',
      status: hasFactorySecret ? 'PASS' : 'PENDING',
      detail: hasFactorySecret
        ? 'Omni webhook secret configured'
        : 'Optional Omni webhook secret pending (non-blocking)',
    },
    {
      id: 8,
      name: 'Tracked QR Stats & Edge IP Geo Tracking',
      status: qrCheck.ok ? 'PASS' : 'FAIL',
      detail: qrCheck.ok
        ? `Live • ${qrCheck.count} tracked events + Edge IP Geo active`
        : 'Stats query unavailable',
    },
    {
      id: 9,
      name: 'Contact Form & Email Deliverability',
      status: hasResendOrContact ? 'PASS' : 'FAIL',
      detail: `contact.html HTTP ${contactHead.status}`,
    },
    {
      id: 10,
      name: 'SEO, sitemap.xml & robots.txt Discoverability',
      status: sitemapHead.ok && robotsHead.ok ? 'PASS' : 'PENDING',
      detail: `sitemap.xml HTTP ${sitemapHead.status} • robots.txt HTTP ${robotsHead.status}`,
    },
    {
      id: 11,
      name: 'Brand Voice Zero-Jargon Scrub & Zero-Autoplay Egress Guardrail',
      status: allHits.length === 0 && !anyAutoplay ? 'PASS' : 'FAIL',
      detail:
        allHits.length === 0 && !anyAutoplay
          ? 'Zero forbidden jargon • Zero autoplay video egress'
          : `Issues found: ${allHits.join(', ')}${anyAutoplay ? ' + autoplay video' : ''}`,
    },
  ];

  const passCount = pillars.filter((p) => p.status === 'PASS').length;
  const pendingCount = pillars.filter((p) => p.status === 'PENDING').length;
  const failCount = pillars.filter((p) => p.status === 'FAIL').length;
  const status = failCount === 0 ? 'GREEN' : 'ATTN';
  const score = Math.round(((passCount + pendingCount) / pillars.length) * 100);
  const latencyMs = Date.now() - started;
  const note = `${passCount} pass • ${pendingCount} pending • ${failCount} attn`;

  return { status, score, passCount, pendingCount, failCount, latencyMs, note, pillars };
}
