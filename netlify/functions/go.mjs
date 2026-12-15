// netlify/functions/go.mjs
// Dynamic Shortener & QR Scan Tracking System for I.S Moringa
// Routes: https://ismoringa.com/go/<slug>
// Supports dynamic overrides in Supabase `qr_links` + scan telemetry in `qr_scan_events`,
// with rock-solid built-in defaults so every QR code works immediately with zero downtime.

const AMAZON_BOOK_URL =
  'https://www.amazon.com/Arrival-Moringa-Trees-Christopher-Vivace-ebook/dp/B0F749658K/ref=sr_1_1?sr=8-1';

const DEFAULT_LINKS = {
  book: AMAZON_BOOK_URL,
  amazon: AMAZON_BOOK_URL,
  audiobook: 'https://www.amazon.com/dp/B0F749658K',
  audible: 'https://www.amazon.com/dp/B0F749658K',
  app: 'https://ismoringa.com/app.html?source=qr#early-access',
  shop: 'https://ismoringa.com/shop.html?source=qr',
  merch: 'https://shop.ismoringa.com/',
  apparel: 'https://shop.ismoringa.com/',
  gear: 'https://shop.ismoringa.com/',
  store: 'https://shop.ismoringa.com/',
  home: 'https://ismoringa.com/?source=qr',
  contact: 'https://ismoringa.com/contact.html?source=qr',
  // Level 1-5 Interactive Book QR Codes (auto-morphs the 3D Lightbearer!)
  lumo: 'https://ismoringa.com/app.html?source=qr&level=1&hero=lumo#early-access',
  level1: 'https://ismoringa.com/app.html?source=qr&level=1&hero=lumo#early-access',
  zyntra: 'https://ismoringa.com/app.html?source=qr&level=2&hero=zyntra#early-access',
  level2: 'https://ismoringa.com/app.html?source=qr&level=2&hero=zyntra#early-access',
  choko: 'https://ismoringa.com/app.html?source=qr&level=3&hero=choko#early-access',
  level3: 'https://ismoringa.com/app.html?source=qr&level=3&hero=choko#early-access',
  froska: 'https://ismoringa.com/app.html?source=qr&level=4&hero=froska#early-access',
  level4: 'https://ismoringa.com/app.html?source=qr&level=4&hero=froska#early-access',
  lumina: 'https://ismoringa.com/app.html?source=qr&level=5&hero=lumina#early-access',
  level5: 'https://ismoringa.com/app.html?source=qr&level=5&hero=lumina#early-access',
  journey: 'https://ismoringa.com/app.html?source=qr&level=all#early-access',
  // Direct App, Map, Characters & Social Reel Funnels
  play: 'https://ismoringa.com/play/dashboard?source=social',
  map: 'https://ismoringa.com/play/map?source=social',
  characters: 'https://ismoringa.com/play/characters?source=social',
  reel1: 'https://ismoringa.com/go/book?utm_content=reel_01',
  reel2: 'https://ismoringa.com/play/characters?source=reel_02',
  reel3: 'https://ismoringa.com/play/dashboard?source=reel_03',
  // The 6 Ancient Lightbearers (Collector's Edition Chapters 5-7)
  blaze: 'https://ismoringa.com/?source=qr&hero=blaze',
  frost: 'https://ismoringa.com/?source=qr&hero=frost',
  shock: 'https://ismoringa.com/?source=qr&hero=shock',
  aqua: 'https://ismoringa.com/?source=qr&hero=aqua',
  terra: 'https://ismoringa.com/?source=qr&hero=terra',
  gale: 'https://ismoringa.com/?source=qr&hero=gale',
};

function sanitizeSlug(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/^go\//, '')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 48);
}

async function lookupAndLogSupabase(slug, fallbackUrl, meta) {
  if (slug.startsWith('__sys_')) return fallbackUrl;
  const supaUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supaUrl || !serviceKey) return fallbackUrl;

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  let destination = fallbackUrl;
  try {
    // 1. Check for dynamic destination override in qr_links
    const res = await fetch(
      `${supaUrl}/rest/v1/qr_links?slug=eq.${encodeURIComponent(slug)}&is_active=eq.true&select=destination_url,scan_count&limit=1`,
      { headers, signal: AbortSignal.timeout(1800) }
    );
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0]?.destination_url) {
        destination = rows[0].destination_url;
        const nextCount = Number(rows[0].scan_count || 0) + 1;
        // Fire-and-forget count increment
        fetch(`${supaUrl}/rest/v1/qr_links?slug=eq.${encodeURIComponent(slug)}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ scan_count: nextCount, last_scanned_at: new Date().toISOString() }),
        }).catch(() => {});
      }
    }

    // 2. Log scan event in qr_scan_events
    fetch(`${supaUrl}/rest/v1/qr_scan_events`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        slug,
        destination_url: destination,
        referrer: meta.referrer,
        user_agent: meta.userAgent,
        country: meta.country,
        query_string: meta.queryString,
      }),
    }).catch(() => {});
  } catch {
    // Never block redirect if Supabase is unreachable or tables aren't migrated yet
  }

  return destination;
}

const CLOAKED_BRAND_DESTINATIONS = {
  moringa: 'https://ismoringa.com/',
  merch: 'https://shop.ismoringa.com/',
  shop: 'https://shop.ismoringa.com/',
  apparel: 'https://shop.ismoringa.com/',
  book: AMAZON_BOOK_URL,
  play: 'https://ismoringa.com/play/dashboard',
  app: 'https://ismoringa.com/app.html#early-access',
  local: 'https://localprolaunchpad.com/',
  studio: 'https://studioprolaunchpad.com/',
  geotap: 'https://geotapsites.com/',
  companion: 'https://geotapsites.com/3d-companion-studio',
  spinmylook: 'https://spinmylook.com/',
  vybeform: 'https://wearvybeform.com/',
  truespark: 'https://jointruespark.com/',
};

function sanitizePartnerCode(raw) {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48);
  return clean.length >= 2 ? clean : '';
}

function readPartnerCookie(request) {
  const cookieHeader = request.headers.get('cookie') || '';
  const m = cookieHeader.match(/(?:^|;\s*)is_partner_ref=([^;]+)/);
  return m ? sanitizePartnerCode(decodeURIComponent(m[1])) : '';
}

export default async (request, context) => {
  const url = new URL(request.url);
  const pathAfterGo = url.pathname.replace(/^\/(\.netlify\/functions\/go|go)\/?/i, '').replace(/\/+$/, '');
  const segments = pathAfterGo ? pathAfterGo.split('/').filter(Boolean) : [];

  // Layer 2 Universal Cloaked Affiliate Route: /go/<partnerCode>/<brand>
  let slug = 'book';
  let partnerRef = sanitizePartnerCode(url.searchParams.get('ref') || url.searchParams.get('a') || '') || readPartnerCookie(request);
  let fallbackUrl = DEFAULT_LINKS.home;

  if (segments.length >= 2) {
    const candidateCode = sanitizePartnerCode(segments[0]);
    const brandKey = sanitizeSlug(segments[1]);
    if (candidateCode && CLOAKED_BRAND_DESTINATIONS[brandKey]) {
      partnerRef = candidateCode;
      slug = `ref-${candidateCode}-${brandKey}`;
      fallbackUrl = CLOAKED_BRAND_DESTINATIONS[brandKey];
    } else {
      slug = sanitizeSlug(segments[0] || 'book') || 'book';
      fallbackUrl = DEFAULT_LINKS[slug] || DEFAULT_LINKS.home;
    }
  } else {
    slug = sanitizeSlug(segments[0] || url.searchParams.get('slug') || 'book') || 'book';
    fallbackUrl = DEFAULT_LINKS[slug] || DEFAULT_LINKS.home;
  }

  const meta = {
    referrer: (request.headers.get('referer') || '').slice(0, 300),
    userAgent: (request.headers.get('user-agent') || '').slice(0, 300),
    country: request.headers.get('x-nf-country') || context?.geo?.country?.code || 'unknown',
    queryString: (partnerRef ? `?ref=${partnerRef}${url.search ? '&' + url.search.replace(/^\?/, '') : ''}` : url.search).slice(0, 200),
  };

  const destination = await lookupAndLogSupabase(slug, fallbackUrl, meta);

  // Preserve incoming UTM / ref tracking params on the destination URL
  let finalDestination = destination;
  try {
    const destUrl = new URL(destination);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref', 'reality']) {
      const val = url.searchParams.get(key);
      if (val && !destUrl.searchParams.has(key)) {
        destUrl.searchParams.set(key, val);
      }
    }
    if (partnerRef && !destUrl.searchParams.has('ref')) {
      destUrl.searchParams.set('ref', partnerRef);
    }
    finalDestination = destUrl.toString();
  } catch {
    finalDestination = destination;
  }

  const responseHeaders = {
    Location: finalDestination,
    'Cache-Control': 'private, no-store, no-cache, must-revalidate',
    'X-IS-QR-Slug': slug,
  };
  if (partnerRef) {
    responseHeaders['Set-Cookie'] = `is_partner_ref=${encodeURIComponent(partnerRef)}; Path=/; Max-Age=5184000; SameSite=Lax; Secure`;
  }

  return new Response(null, {
    status: 302,
    headers: responseHeaders,
  });
};
