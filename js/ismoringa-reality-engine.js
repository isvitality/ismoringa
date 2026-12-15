// js/ismoringa-reality-engine.js
// I.S. Moringa — 5 Dynamic Audience Landing Realities (Ad-to-Page Match)
// Auto-activates #ism-reality-welcome-bar on ?reality=<book|vitality|recipes|lightbearer|global>
// Morphs hero headline, accent palette & 1-tap CTA while keeping every visitor unified in ismoringa.com.
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const STORAGE_KEY = 'ism_active_reality';
  const FOUNDER_EMAIL = 'christophervivace72@gmail.com';

  function isAdminViewer() {
    try {
      const appUserRaw = localStorage.getItem('moringa_app_user');
      if (appUserRaw) {
        const u = JSON.parse(appUserRaw);
        const email = String(u?.email || '').trim().toLowerCase();
        if (email === FOUNDER_EMAIL || u?.role === 'admin') return true;
      }
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.startsWith('sb-') && k.endsWith('-auth-token')) {
          const parsed = JSON.parse(localStorage.getItem(k) || '{}');
          const email = String(parsed?.user?.email || parsed?.currentSession?.user?.email || '').trim().toLowerCase();
          if (email === FOUNDER_EMAIL) return true;
        }
      }
    } catch {}
    return false;
  }

  const REALITIES = {
    book: {
      key: 'book',
      pill: '📖 Book',
      badge: '📖 BOOK & AUDIOBOOK REALITY',
      headline: 'Enter The Arrival of the Moringa Trees',
      sub: 'Listen to The Great Tree audiobook preview or grab the Collector’s Edition on Amazon Kindle.',
      ctaLabel: '🎧 Preview Audiobook & Get Book →',
      ctaHref: '/#editions',
      secondaryLabel: '🛒 Amazon Kindle',
      secondaryHref: '/go/book?utm_source=reality_bar&utm_campaign=book',
      bg: 'linear-gradient(135deg, #064e3b 0%, #14532d 55%, #78350f 100%)',
      accent: '#fbbf24',
      heroTitle: 'The Arrival of the Moringa Trees',
      heroCta: '📖 Read & Listen to the Story',
    },
    vitality: {
      key: 'vitality',
      pill: '🌿 Vitality',
      badge: '🌿 PURE MORINGA VITALITY REALITY',
      headline: 'Unlock Pure Moringa Vitality (90+ Nutrients)',
      sub: 'Official Lightbearer Family Apparel & Merch is LIVE now — plus preview our upcoming organic Moringa mixes & oils.',
      ctaLabel: '🛍️ Explore Vitality Shop →',
      ctaHref: '/shop.html?reality=vitality',
      secondaryLabel: '👕 Live Merch Store',
      secondaryHref: '/go/merch?utm_source=reality_bar&utm_campaign=vitality',
      bg: 'linear-gradient(135deg, #052e16 0%, #065f46 55%, #0f766e 100%)',
      accent: '#34d399',
      heroTitle: 'Pure Moringa Vitality — 90+ Bioavailable Nutrients',
      heroCta: '🌿 Shop Vitality Collection',
    },
    recipes: {
      key: 'recipes',
      pill: '🍫 Recipes',
      badge: '🍫 5-MINUTE SUPERFOOD KITCHEN REALITY',
      headline: '5-Minute Moringa Smoothies, Chocolate & Pancakes',
      sub: 'Kid-approved superfood recipes powered by Lumo, Zyntra, Choko, Froska & Lumina — eat, transform, shine!',
      ctaLabel: '🥣 Unlock 5 Family Recipes →',
      ctaHref: '/play/',
      secondaryLabel: '🛍️ Preview Recipe Mixes',
      secondaryHref: '/shop.html?reality=recipes#moringa-products',
      bg: 'linear-gradient(135deg, #451a03 0%, #78350f 55%, #065f46 100%)',
      accent: '#fcd34d',
      heroTitle: '5-Minute Moringa Smoothies, Chocolate & Pancakes',
      heroCta: '🍫 Open Family Recipe Quests',
    },
    lightbearer: {
      key: 'lightbearer',
      pill: '✨ Lightbearer',
      badge: '✨ 3D LIGHTBEARER UNIVERSE REALITY',
      headline: 'Choose Your Lightbearer (HeroLume, Choko, Froska, Lumina, Lumo, Zyntra)',
      sub: 'Collect Level 1–5 cards, summon 12 interactive 3D Guardians & light up the live 3D World Map.',
      ctaLabel: '✨ Launch Lightbearer World →',
      ctaHref: '/play/characters',
      secondaryLabel: '📱 Get Web App',
      secondaryHref: '/app.html?reality=lightbearer',
      bg: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 52%, #065f46 100%)',
      accent: '#c4b5fd',
      heroTitle: 'Choose Your Lightbearer & Awaken the 3D World',
      heroCta: '✨ Enter Lightbearer World',
    },
    global: {
      key: 'global',
      pill: '🌍 Global',
      badge: '🇯🇲🌍 GLOBAL ROOTS & COMMUNITY REALITY',
      headline: 'From Ancient Roots to a Connected World',
      sub: 'From Jamaica & the Caribbean to families worldwide — explore the complete I.S. Moringa Book, Shop, 3D World & Community.',
      ctaLabel: '🌍 Launch Live 3D World Map →',
      ctaHref: '/play/map',
      secondaryLabel: '⚡ TrueSpark Community',
      secondaryHref: 'https://truesparkconnect.com/?ref=ismoringa_global',
      bg: 'linear-gradient(135deg, #064e3b 0%, #0f766e 50%, #92400e 100%)',
      accent: '#fde047',
      heroTitle: 'From Ancient Roots to a Connected World',
      heroCta: '🌍 Explore the Global Ecosystem',
    },
  };

  function getRequestedReality() {
    try {
      const qs = new URLSearchParams(window.location.search);
      const q = (qs.get('reality') || '').trim().toLowerCase();
      if (q && REALITIES[q]) {
        sessionStorage.setItem(STORAGE_KEY, q);
        return q;
      }
      if (q === 'off' || q === 'none') {
        sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
      const saved = (sessionStorage.getItem(STORAGE_KEY) || '').trim().toLowerCase();
      if (saved && REALITIES[saved]) return saved;
    } catch {}
    return null;
  }

  function injectStyles() {
    if (document.getElementById('ism-reality-styles')) return;
    const style = document.createElement('style');
    style.id = 'ism-reality-styles';
    style.textContent = `
      #ism-reality-welcome-bar {
        position: relative;
        z-index: 140;
        width: 100%;
        box-sizing: border-box;
        color: #f8fafc;
        font-family: 'Poppins', system-ui, -apple-system, sans-serif;
        border-bottom: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow: 0 12px 30px rgba(2, 6, 23, 0.35);
      }
      .ism-rw-inner {
        max-width: 1200px;
        margin: 0 auto;
        padding: 12px 16px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ism-rw-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .ism-rw-copy {
        flex: 1 1 280px;
        min-width: 0;
        text-align: left;
      }
      .ism-rw-badge {
        display: inline-block;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 2px 8px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.14);
        margin-bottom: 4px;
      }
      .ism-rw-title {
        margin: 0;
        font-size: clamp(0.95rem, 2.2vw, 1.18rem);
        font-weight: 800;
        line-height: 1.25;
        color: #ffffff;
      }
      .ism-rw-sub {
        margin: 2px 0 0;
        font-size: 12px;
        line-height: 1.4;
        color: rgba(248, 250, 252, 0.88);
      }
      .ism-rw-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .ism-rw-cta {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        text-decoration: none;
        color: #0f172a;
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
        transition: transform 160ms ease;
      }
      .ism-rw-cta:hover { transform: translateY(-1px); }
      .ism-rw-sec {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 7px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        text-decoration: none;
        color: #ffffff;
        background: rgba(255, 255, 255, 0.14);
        border: 1px solid rgba(255, 255, 255, 0.3);
      }
      .ism-rw-sec:hover { background: rgba(255, 255, 255, 0.24); }
      .ism-rw-close {
        background: rgba(0, 0, 0, 0.28);
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.25);
        border-radius: 999px;
        width: 28px;
        height: 28px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .ism-rw-switcher {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding-top: 8px;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
        font-size: 11px;
      }
      .ism-rw-sw-label {
        font-weight: 700;
        color: rgba(255, 255, 255, 0.8);
        margin-right: 4px;
      }
      .ism-rw-pill {
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background 140ms ease, color 140ms ease;
      }
      .ism-rw-pill:hover { background: rgba(255, 255, 255, 0.22); }
      .ism-rw-pill.active {
        background: #ffffff;
        color: #0f172a;
        border-color: #ffffff;
      }
    `;
    document.head.appendChild(style);
  }

  function applyHeroMorph(r) {
    // Gently morph hero h1 on homepage only when reality is active, preserving original text cleanly
    const isHome = /^\/(index\.html)?$/i.test(window.location.pathname);
    if (!isHome) return;
    const h1 = document.querySelector('.hero h1, .hero-title-box h1');
    if (h1) {
      if (!h1.dataset.origText) h1.dataset.origText = h1.textContent || '';
      h1.textContent = r.heroTitle;
    }
  }

  function renderRealityBar(key) {
    const r = REALITIES[key];
    if (!r) return;
    injectStyles();

    try {
      sessionStorage.setItem(STORAGE_KEY, key);
      const url = new URL(window.location.href);
      if (url.searchParams.get('reality') !== key) {
        url.searchParams.set('reality', key);
        window.history.replaceState({}, '', url.toString());
      }
    } catch {}

    let bar = document.getElementById('ism-reality-welcome-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'ism-reality-welcome-bar';
      document.body.insertBefore(bar, document.body.firstChild);
    }

    bar.style.background = r.bg;
    bar.setAttribute('data-reality', key);

    const pillsHtml = Object.values(REALITIES)
      .map(
        (item) =>
          `<button type="button" class="ism-rw-pill${item.key === key ? ' active' : ''}" data-switch-reality="${item.key}">${item.pill}</button>`
      )
      .join('');

    const showAdminSwitcher = isAdminViewer();
    const switcherHtml = showAdminSwitcher
      ? `
        <div class="ism-rw-switcher" role="navigation" aria-label="Switch I.S. Moringa Reality">
          <span class="ism-rw-sw-label">🛡️ Admin Preview • Switch Reality:</span>
          ${pillsHtml}
        </div>
      `
      : '';

    const isExtSec = /^https?:\/\//i.test(r.secondaryHref);
    bar.innerHTML = `
      <div class="ism-rw-inner">
        <div class="ism-rw-top">
          <div class="ism-rw-copy">
            <span class="ism-rw-badge" style="color:${r.accent};border:1px solid ${r.accent}66;">${r.badge}</span>
            <h2 class="ism-rw-title">${r.headline}</h2>
            <p class="ism-rw-sub">${r.sub}</p>
          </div>
          <div class="ism-rw-actions">
            <a class="ism-rw-cta" style="background:${r.accent};" href="${r.ctaHref}">${r.ctaLabel}</a>
            <a class="ism-rw-sec" href="${r.secondaryHref}"${isExtSec ? ' target="_blank" rel="noopener noreferrer"' : ''}>${r.secondaryLabel}</a>
            <button type="button" class="ism-rw-close" id="ism-rw-close-btn" aria-label="Dismiss reality bar" title="Close">✕</button>
          </div>
        </div>
        ${switcherHtml}
      </div>
    `;

    bar.querySelectorAll('[data-switch-reality]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextKey = btn.getAttribute('data-switch-reality');
        if (nextKey && REALITIES[nextKey]) renderRealityBar(nextKey);
      });
    });

    const closeBtn = bar.querySelector('#ism-rw-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        bar.remove();
        try { sessionStorage.removeItem(STORAGE_KEY); } catch {}
        const h1 = document.querySelector('.hero h1, .hero-title-box h1');
        if (h1 && h1.dataset.origText) h1.textContent = h1.dataset.origText;
      });
    }

    applyHeroMorph(r);
  }

  function init() {
    const active = getRequestedReality();
    if (active) renderRealityBar(active);
  }

  window.ISMoringaRealities = {
    REALITIES,
    activate: renderRealityBar,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
