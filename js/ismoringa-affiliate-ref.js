// js/ismoringa-affiliate-ref.js
// I.S. Ecosystem Universal Affiliate & Partner Attribution Spine (Layer 1 — Zero-Gap Attribution)
// - Captures ?ref=<code> or ?a=<code> into a 60-day `is_partner_ref` cookie (SameSite=Lax; Secure)
// - Preserves ?ref=<code> across outbound I.S. Ecosystem & shop.ismoringa.com links
// - Exposes window.ISMoringaAffiliate for future Stripe checkout metadata (partner_code, referred_by, product_kind)
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const COOKIE_NAME = 'is_partner_ref';
  const MAX_AGE_SEC = 60 * 24 * 60 * 60; // 60 days
  const ECOSYSTEM_HOSTS = new Set([
    'ismoringa.com',
    'www.ismoringa.com',
    'shop.ismoringa.com',
    'truesparkconnect.com',
    'jointruespark.com',
    'wearvybeform.com',
    'geotapsites.com',
    'localprolaunchpad.com',
    'studioprolaunchpad.com',
    'spinmylook.com',
  ]);

  function sanitizeCode(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48);
    return cleaned.length >= 2 ? cleaned : '';
  }

  function readCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
      return m ? sanitizeCode(decodeURIComponent(m[1])) : '';
    } catch {
      return '';
    }
  }

  function writeCookie(code) {
    const clean = sanitizeCode(code);
    if (!clean) return '';
    try {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${COOKIE_NAME}=${encodeURIComponent(clean)}; Path=/; Max-Age=${MAX_AGE_SEC}; SameSite=Lax${secure}`;
      localStorage.setItem(COOKIE_NAME, clean);
    } catch {}
    return clean;
  }

  function getRef() {
    try {
      const qs = new URLSearchParams(window.location.search);
      const fromUrl = sanitizeCode(qs.get('ref') || qs.get('a') || '');
      if (fromUrl) return writeCookie(fromUrl);
    } catch {}
    const fromCookie = readCookie(COOKIE_NAME);
    if (fromCookie) return fromCookie;
    try {
      const fromLs = sanitizeCode(localStorage.getItem(COOKIE_NAME) || '');
      if (fromLs) return writeCookie(fromLs);
    } catch {}
    return '';
  }

  function decorateUrl(href, extraParams) {
    const ref = getRef();
    if (!ref || !href) return href;
    try {
      const u = new URL(href, window.location.origin);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return href;
      const host = u.hostname.toLowerCase();
      if (!ECOSYSTEM_HOSTS.has(host)) return href;
      if (!u.searchParams.has('ref')) u.searchParams.set('ref', ref);
      if (extraParams && typeof extraParams === 'object') {
        for (const [k, v] of Object.entries(extraParams)) {
          if (v && !u.searchParams.has(k)) u.searchParams.set(k, String(v));
        }
      }
      return u.toString();
    } catch {
      return href;
    }
  }

  function decorateEcosystemLinks() {
    const ref = getRef();
    if (!ref) return;
    document.querySelectorAll('a[href]').forEach((a) => {
      const rawHref = a.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return;
      try {
        const u = new URL(rawHref, window.location.origin);
        const host = u.hostname.toLowerCase();
        const isMerchOrPartnerLink =
          host === 'shop.ismoringa.com' ||
          (host !== window.location.hostname.toLowerCase() && ECOSYSTEM_HOSTS.has(host)) ||
          /^\/go\/(merch|apparel|gear|store|shop|book|play|app)/i.test(u.pathname);
        if (isMerchOrPartnerLink && !u.searchParams.has('ref')) {
          u.searchParams.set('ref', ref);
          a.setAttribute('href', u.toString());
        }
      } catch {}
    });
  }

  // Capture ref immediately on script load
  const activeRef = getRef();

  window.ISMoringaAffiliate = {
    BRAND: 'IS_MORINGA',
    PAYOUT_STATUS: 'TBA_LOCKED_IN',
    getRef,
    setRef: writeCookie,
    decorateUrl,
    getCheckoutMetadata: (productKind = 'physical') => {
      const code = getRef();
      return {
        ecosystem_brand: 'IS_MORINGA',
        product_kind: productKind === 'digital' ? 'digital' : 'physical',
        ...(code ? { partner_code: code, referred_by: code } : {}),
      };
    },
  };

  if (activeRef) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', decorateEcosystemLinks);
    } else {
      decorateEcosystemLinks();
    }
  }
})();
