// netlify/functions/companion-settings.mjs
// Site-wide 3D Being Companion settings API (lasersEnabled, collisionFlowEnabled, hoverInfoEnabled).
// Persists in Supabase `qr_links` under reserved inactive slug `__sys_companion_3d` so all visitors
// immediately inherit Admin toggles without requiring a new table or redeploy.

const CONFIG_SLUG = '__sys_companion_3d';
const DEFAULTS = {
  lasersEnabled: false,
  collisionFlowEnabled: false,
  hoverInfoEnabled: true,
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Cache-Control': 'no-store',
    },
  });
}

function decodeConfigUrl(urlStr) {
  const cfg = { ...DEFAULTS };
  if (!urlStr || typeof urlStr !== 'string') return cfg;
  try {
    const u = new URL(urlStr);
    const p = u.searchParams;
    if (p.has('lasers')) cfg.lasersEnabled = p.get('lasers') === '1';
    if (p.has('collision')) cfg.collisionFlowEnabled = p.get('collision') === '1';
    if (p.has('hoverInfo')) cfg.hoverInfoEnabled = p.get('hoverInfo') !== '0';
  } catch {}
  return cfg;
}

function encodeConfigUrl(cfg) {
  const params = new URLSearchParams({
    lasers: cfg.lasersEnabled ? '1' : '0',
    collision: cfg.collisionFlowEnabled ? '1' : '0',
    hoverInfo: cfg.hoverInfoEnabled ? '1' : '0',
  });
  return `https://ismoringa.com/__companion_cfg?${params.toString()}`;
}

async function verifyAdmin(request, supaUrl, serviceKey, anonKey) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return false;

  try {
    const userRes = await fetch(`${supaUrl}/auth/v1/user`, {
      headers: {
        apikey: anonKey || serviceKey,
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!userRes.ok) return false;
    const user = await userRes.json();
    if (!user || !user.id) return false;

    const email = (user.email || '').toLowerCase();
    if (email === 'christophervivace72@gmail.com') return true;

    const profRes = await fetch(
      `${supaUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=role&limit=1`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (profRes.ok) {
      const rows = await profRes.json();
      if (Array.isArray(rows) && rows[0]?.role === 'admin') return true;
    }
  } catch {}
  return false;
}

export default async (request) => {
  if (request.method === 'OPTIONS') return json({ ok: true });

  const supaUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  const anonKey = process.env.SUPABASE_ANON_KEY || '';

  if (!supaUrl || !serviceKey) {
    return json({ ok: true, connected: false, ...DEFAULTS });
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  if (request.method === 'POST') {
    const isAdmin = await verifyAdmin(request, supaUrl, serviceKey, anonKey);
    if (!isAdmin) {
      return json({ ok: false, error: 'Admin authentication required.' }, 403);
    }

    try {
      const body = await request.json();
      const nextCfg = {
        lasersEnabled: Boolean(body.lasersEnabled),
        collisionFlowEnabled: Boolean(body.collisionFlowEnabled),
        hoverInfoEnabled: body.hoverInfoEnabled !== false,
      };
      const destination_url = encodeConfigUrl(nextCfg);

      const res = await fetch(`${supaUrl}/rest/v1/qr_links`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({
          slug: CONFIG_SLUG,
          destination_url,
          is_active: false,
        }),
      });
      if (!res.ok) {
        const txt = await res.text();
        return json({ ok: false, error: txt.slice(0, 200) }, 500);
      }
      return json({ ok: true, connected: true, ...nextCfg });
    } catch (err) {
      return json({ ok: false, error: err?.message || 'Could not save companion settings' }, 500);
    }
  }

  // GET: Return current global 3D Being Companion settings
  try {
    const res = await fetch(
      `${supaUrl}/rest/v1/qr_links?slug=eq.${CONFIG_SLUG}&select=destination_url&limit=1`,
      { headers, signal: AbortSignal.timeout(4000) }
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0]?.destination_url) {
        return json({ ok: true, connected: true, ...decodeConfigUrl(rows[0].destination_url) });
      }
    }
  } catch {}

  return json({ ok: true, connected: true, ...DEFAULTS });
};
