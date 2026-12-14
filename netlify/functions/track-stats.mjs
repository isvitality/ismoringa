// netlify/functions/track-stats.mjs
// Live Click & Social Tracking Analytics API for I.S Moringa Admin Studio
// Reads `qr_links` + recent `qr_scan_events` from Supabase and supports Vivace-Only custom tracked slugs.

import { verifyVivaceOnly } from './_preflight-core.mjs';
import { isValidHttpUrl, privateNoStoreHeaders } from './_security-guardian.mjs';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: privateNoStoreHeaders(),
  });
}

export default async (request) => {
  if (request.method === 'OPTIONS') return json({ ok: true });

  const supaUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supaUrl || !serviceKey) {
    return json({ ok: true, connected: false, totalClicks: 0, bySlug: {}, bySource: {}, recent: [], links: [] });
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  // POST: Create or update a custom tracked shortlink in `qr_links` (STRICT Vivace-Only + Seal S13 URL validation)
  if (request.method === 'POST') {
    const auth = await verifyVivaceOnly(request);
    if (!auth.ok) {
      return json({ ok: false, error: auth.error }, auth.status);
    }
    try {
      const body = await request.json();
      const slug = String(body.slug || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48);
      const destination_url = String(body.destination_url || '').trim();
      if (!slug || slug.startsWith('__sys_') || !isValidHttpUrl(destination_url)) {
        return json({ ok: false, error: 'Valid non-reserved slug and https:// destination_url required.' }, 400);
      }
      const res = await fetch(`${supaUrl}/rest/v1/qr_links`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({ slug, destination_url, is_active: true }),
      });
      if (!res.ok) {
        const txt = await res.text();
        return json({ ok: false, error: txt.slice(0, 200) }, 500);
      }
      const saved = await res.json();
      return json({ ok: true, shortUrl: `https://ismoringa.com/go/${slug}`, link: saved?.[0] || { slug, destination_url } });
    } catch (err) {
      return json({ ok: false, error: err?.message || 'Could not save tracked link' }, 500);
    }
  }

  // GET: Aggregate live click analytics from qr_scan_events & qr_links
  try {
    const [eventsRes, linksRes] = await Promise.all([
      fetch(`${supaUrl}/rest/v1/qr_scan_events?select=slug,destination_url,referrer,country,query_string,created_at&order=created_at.desc&limit=250`, {
        headers,
        signal: AbortSignal.timeout(4000),
      }),
      fetch(`${supaUrl}/rest/v1/qr_links?select=slug,destination_url,scan_count,last_scanned_at,is_active&order=scan_count.desc&limit=100`, {
        headers,
        signal: AbortSignal.timeout(4000),
      }),
    ]);

    const events = eventsRes.ok ? await eventsRes.json() : [];
    const rawLinks = linksRes.ok ? await linksRes.json() : [];
    const links = Array.isArray(rawLinks) ? rawLinks.filter((l) => !String(l?.slug || '').startsWith('__sys_')) : [];

    const bySlug = {};
    const bySource = {};
    for (const ev of Array.isArray(events) ? events : []) {
      const sl = ev.slug || 'unknown';
      bySlug[sl] = (bySlug[sl] || 0) + 1;
      let src = 'direct / qr';
      if (ev.query_string) {
        try {
          const sp = new URLSearchParams(ev.query_string.replace(/^\?/, ''));
          if (sp.get('utm_source')) src = sp.get('utm_source').toLowerCase();
        } catch {}
      }
      bySource[src] = (bySource[src] || 0) + 1;
    }

    return json({
      ok: true,
      connected: true,
      totalClicks: Array.isArray(events) ? events.length : 0,
      bySlug,
      bySource,
      recent: (Array.isArray(events) ? events : []).slice(0, 25),
      links: Array.isArray(links) ? links : [],
    });
  } catch (err) {
    return json({ ok: false, connected: false, error: err?.message || 'Analytics query failed', totalClicks: 0, bySlug: {}, bySource: {}, recent: [], links: [] });
  }
};
