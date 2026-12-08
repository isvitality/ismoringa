// netlify/functions/geo-stamp.mjs
// Zero-cost Edge IP Geo-Location stamper (x-nf-geo + Cloudflare fallback)
// Stamps ip_country_code, ip_city, ip_region, ip_geo_updated_at on signed-in member profiles
// (throttled to once every 10 minutes unless location changed).

import { extractEdgeGeo, getSupabaseEnv, jsonResponse } from './_preflight-core.mjs';

export default async (request) => {
  if (request.method === 'OPTIONS') return jsonResponse({ ok: true });

  const geo = extractEdgeGeo(request);
  const { supaUrl, serviceKey, anonKey } = getSupabaseEnv();
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!token || !supaUrl || !serviceKey || !geo.countryCode) {
    return jsonResponse({ ok: true, stamped: false, geo });
  }

  try {
    const userRes = await fetch(`${supaUrl}/auth/v1/user`, {
      headers: { apikey: anonKey || serviceKey, Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(4000),
    });
    if (!userRes.ok) return jsonResponse({ ok: true, stamped: false, geo });
    const user = await userRes.json();
    if (!user?.id) return jsonResponse({ ok: true, stamped: false, geo });

    const headers = {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    };

    // Check existing geo to throttle writes (10 min unless location changed)
    const profRes = await fetch(
      `${supaUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}&select=ip_country_code,ip_city,ip_region,ip_geo_updated_at&limit=1`,
      { headers, signal: AbortSignal.timeout(3500) }
    );
    if (!profRes.ok) {
      // Columns may not exist yet — fail gracefully without breaking auth
      return jsonResponse({ ok: true, stamped: false, geo });
    }
    const rows = await profRes.json();
    const cur = rows?.[0];
    if (cur) {
      const samePlace =
        cur.ip_country_code === geo.countryCode &&
        (cur.ip_city || '') === geo.city &&
        (cur.ip_region || '') === geo.region;
      const lastMs = cur.ip_geo_updated_at ? Date.parse(cur.ip_geo_updated_at) : 0;
      if (samePlace && lastMs && Date.now() - lastMs < 10 * 60 * 1000) {
        return jsonResponse({ ok: true, stamped: false, throttled: true, geo });
      }
    }

    const patchRes = await fetch(
      `${supaUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(user.id)}`,
      {
        method: 'PATCH',
        headers: { ...headers, Prefer: 'return=minimal' },
        body: JSON.stringify({
          ip_country_code: geo.countryCode,
          ip_city: geo.city || null,
          ip_region: geo.region || null,
          ip_geo_updated_at: new Date().toISOString(),
        }),
        signal: AbortSignal.timeout(3500),
      }
    );

    return jsonResponse({ ok: true, stamped: patchRes.ok, geo });
  } catch {
    return jsonResponse({ ok: true, stamped: false, geo });
  }
};
