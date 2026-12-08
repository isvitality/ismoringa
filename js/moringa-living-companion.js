// js/moringa-living-companion.js
// 🌳 I.S Moringa × Lightbearer Adventures — 1-for-1 TrueSpark 3D Living Companion Engine
// Features:
// - Progressive <model-viewer> PBR .glb (Sacred Living Moringa Tree + 5 Lightbearers) with crisp 0-KB fallback
// - Critically-damped silky screen-wide free-flight (holds still on hover < 95px, drag-to-park, dblclick resume)
// - Auto-home-perch when typing in any form/input
// - True Scalloped Puffy Cloud Thought Bubble + 3 round cascading circles + floating 💡 Idea Bulb
// - Live 🎙️ Voice Ask (SpeechRecognition), 📌 Park/Follow, 🔊 Harmonic Sparkish Synth, 🌙 Sleep, × Close
// - Power-Flow Character Morph Switcher (Sacred Tree, Lumo, Zyntra, Choko, Froska, Lumina)
// - 3-Beat Visitor-Detected Auto-Tour + Direct "Ask for the Order" Close Bar + 2-Min Presence Flight

(function initMoringaLivingCompanion() {
  if (document.getElementById('is-moringa-companion')) return;

  const AMAZON_URL = '/go/book';
  const POWERED_BY_URL = 'https://localprolaunchpad.com/3d-companion-studio/books?ref=ismoringa&utm_source=ismoringa&utm_medium=powered_by_badge';
  const IS_WHITE_LABEL = new URLSearchParams(window.location.search).get('whiteLabel') === '1';
  const STORAGE_CHAR = 'ismoringa_companion_char';
  const STORAGE_SOUND = 'ismoringa_companion_sound';
  const STORAGE_SLEEP = 'ismoringa_companion_sleep';
  const STORAGE_TOUR = 'ismoringa_companion_tour_v1';

  const CHARACTERS = {
    tree: {
      id: 'tree',
      name: 'The Great Tree',
      short: '🌳 Great Tree',
      powerItem: 'Wisdom of the Stars',
      isFemale: false,
      accent: '#48bb78',
      glow: 'rgba(72, 187, 120, 0.9)',
      avatar: '/images/sacred-living-tree-concept.webp',
      glb: '/assets/moringa-living-tree-3d.glb',
      greeting: 'Hello Bright Star! I am The Great Tree from "The Arrival of the Moringa Trees" by Christopher Vivace & Jody Pope. Ask me for a quote, a Lightbearer recipe, or tap any hero below to morph!',
      tips: [
        '"From stars they journeyed, bringing life and light to our world." — The Great Tree 🌱',
        '"Heroes arise not from might alone, but from the seeds of kindness and courage planted within their hearts." — The Great Tree ✨',
        '"To grow in understanding is to unlock the wisdom of the universe." — Ask me about Blaze, Frost, Shock, Aqua, Terra & Gale or any of the 5 recipes!',
      ],
    },
    lumo: {
      id: 'lumo',
      name: 'Lumo',
      short: '☀️ Lumo',
      powerItem: 'Level 1 • Light Pulse',
      isFemale: false,
      accent: '#f6c945',
      glow: 'rgba(246, 201, 69, 0.92)',
      avatar: '/images/lumosmoothie.webp',
      glb: '/assets/lumo-3d.glb',
      greeting: 'Hello Bright Star! I’m Lumo (Level 1 — Light Pulse)! Blend frozen berries, banana, spinach, honey & 1 tsp Moringa powder to unlock my Moringa Smoothie transformation!',
      tips: [
        'Lumo’s Official Book Recipe: 1 cup frozen berries, 1 banana, 1 cup spinach, 1 tbsp honey, 1 tsp Moringa powder + milk or yogurt!',
        '"Your light now shines bright. Go forth and share it with the world." — The Great Tree ☀️',
      ],
    },
    zyntra: {
      id: 'zyntra',
      name: 'Zyntra',
      short: '⚡ Zyntra',
      powerItem: 'Level 2 • Vitality',
      isFemale: true,
      accent: '#fb923c',
      glow: 'rgba(251, 146, 60, 0.92)',
      avatar: '/images/zyngraenergybite.webp',
      glb: '/assets/zyntra-3d.glb',
      greeting: 'Zzzap, Bright Star! I’m Zyntra (Level 2 — Vitality)! Roll oats, peanut butter, honey, Moringa powder & vanilla into Energy Bites to awaken my electric sparkle!',
      tips: [
        'Zyntra’s Official Book Recipe: 1 cup rolled oats, 1/2 cup peanut butter, 1/3 cup honey, 1/4 cup Moringa powder, 1/2 tsp vanilla — pulse, roll & chill 30 min!',
        '"Your strength shields others & your light inspires. Go forth and shine!" ⚡',
      ],
    },
    choko: {
      id: 'choko',
      name: 'Choko',
      short: '🍫 Choko',
      powerItem: 'Level 3 • Spark Shift',
      isFemale: false,
      accent: '#d97706',
      glow: 'rgba(217, 119, 6, 0.92)',
      avatar: '/images/chokochocolate.webp',
      glb: '/assets/choko-3d.glb',
      greeting: 'Hey hero! I’m Choko (Level 3 — Courage & Spark Shift)! Stir milk, cocoa, honey & Moringa powder for my Moringa Chocolate Milk Shake!',
      tips: [
        'Choko’s Official Book Recipe: Stir 1 cup milk, 1 tbsp cocoa powder, 1 tbsp honey & 1 tsp Moringa powder until smooth!',
        '"Your inner light shall lead you to new heights. Share your gifts, and create a brighter future." 🍫',
      ],
    },
    froska: {
      id: 'froska',
      name: 'Froska',
      short: '❄️ Froska',
      powerItem: 'Level 4 • Frost Shield',
      isFemale: true,
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.92)',
      avatar: '/images/froskapopsicle.webp',
      glb: '/assets/froska-3d.glb',
      greeting: 'Cool vibes, Bright Star! I’m Froska (Level 4 — Frost Shield)! Blend Greek yogurt, frozen berries, honey & Moringa powder and freeze 4 hours for Moringa Popsicles!',
      tips: [
        'Froska’s Official Book Recipe: Blend 1 cup plain Greek yogurt, 1/2 cup frozen mixed berries, 1 tbsp honey & 1 tsp Moringa powder — freeze 4+ hours!',
        'Channel Frost Shield energy and get ready for Level 5 Starlight Vision! ❄️',
      ],
    },
    lumina: {
      id: 'lumina',
      name: 'Lumina',
      short: '🌟 Lumina',
      powerItem: 'Level 5 • Starlight Vision',
      isFemale: true,
      accent: '#c084fc',
      glow: 'rgba(192, 132, 252, 0.92)',
      avatar: '/images/syrapancake.webp',
      glb: '/assets/lumina-3d.glb',
      greeting: 'Shine bright, hero! I’m Lumina (Level 5 — Starlight Vision)! Whisk up Moringa Pancakes to complete your Level 5 Lightbearer awakening!',
      tips: [
        'Lumina’s Official Book Recipe: 1 cup flour, 1 tbsp sugar, 1 tsp baking powder, 1/4 tsp salt + 1 egg, 1 cup milk, 1/4 cup Moringa powder & 2 tbsp melted butter!',
        '"May your light guide the hearts of all. Use it wisely." — The Great Tree 🌟',
      ],
    },
    // The 6 Ancient Lightbearers (Collector's Edition Chapters 5-7 — Rigged 3D GLBs!)
    blaze: {
      id: 'blaze',
      name: 'Blaze',
      short: '🔥 Blaze',
      powerItem: 'Ancient Lightbearer • Fire',
      isFemale: false,
      accent: '#f97316',
      glow: 'rgba(249, 115, 22, 0.92)',
      avatar: '/images/ancient/blaze.png',
      glb: '/assets/models/ancient-blaze.glb',
      greeting: 'Blaze reporting for duty! I’m one of the 6 Ancient Lightbearers from Chapters 5–7 — wielding my golden flame sword to light the way!',
      tips: [
        'In Chapter 6, Blaze lit the path through the shadow forest with his fiery Moringa blade! 🔥',
        'Tap Terra, Frost, Shock, Aqua, or Gale to meet the rest of the original 6 Ancient Lightbearers!',
      ],
    },
    frost: {
      id: 'frost',
      name: 'Frost',
      short: '🧊 Frost',
      powerItem: 'Ancient Lightbearer • Ice',
      isFemale: true,
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.92)',
      avatar: '/images/ancient/frost.png',
      glb: '/assets/models/ancient-frost.glb',
      greeting: 'Stay cool, Bright Star! I’m Frost, Ancient Lightbearer of Ice — freezing the darkness with crystalline Moringa light!',
      tips: [
        'In Chapter 6, Frost froze the swirling shadow mist with her icy crystal rings! ❄️',
        'We passed the torch to Lumo, Zyntra, Choko, Froska & Lumina so real kids like you can awaken!',
      ],
    },
    shock: {
      id: 'shock',
      name: 'Shock',
      short: '⚡ Shock',
      powerItem: 'Ancient Lightbearer • Lightning',
      isFemale: false,
      accent: '#facc15',
      glow: 'rgba(250, 204, 21, 0.92)',
      avatar: '/images/ancient/shock.png',
      glb: '/assets/models/ancient-shock.glb',
      greeting: 'Boom! I’m Shock, Ancient Lightbearer of Lightning — charging the night sky with golden-white Moringa bolts!',
      tips: [
        'In Chapter 6, Shock blasted back the shadows with lightning so bright! ⚡',
        'Grab the Collector’s Edition book to see all 6 Ancient Lightbearers unite on Page 90!',
      ],
    },
    aqua: {
      id: 'aqua',
      name: 'Aqua',
      short: '💧 Aqua',
      powerItem: 'Ancient Lightbearer • Water',
      isFemale: true,
      accent: '#2dd4bf',
      glow: 'rgba(45, 212, 191, 0.92)',
      avatar: '/images/ancient/aqua.png',
      glb: '/assets/models/ancient-aqua.glb',
      greeting: 'Flow with light, hero! I’m Aqua, Ancient Lightbearer of Water — guiding crystal tidal waves to heal the forest!',
      tips: [
        'In Chapter 6, Aqua washed away the shadow mist with luminous ocean-teal waves! 💧',
        'Ready to join us? Try Lumo’s Moringa Smoothie recipe in the back of the book!',
      ],
    },
    terra: {
      id: 'terra',
      name: 'Terra',
      short: '🌿 Terra',
      powerItem: 'Ancient Lightbearer • Earth',
      isFemale: true,
      accent: '#22c55e',
      glow: 'rgba(34, 197, 94, 0.92)',
      avatar: '/images/ancient/terra.png',
      glb: '/assets/models/ancient-terra.glb',
      greeting: 'Stand strong, Bright Star! I’m Terra, Ancient Lightbearer of Earth — summoning glowing Moringa roots to protect every living thing!',
      tips: [
        'In Chapter 6, Terra shook the ground with her giant glowing Moringa leaf! 🌿',
        'Every Moringa seed holds the power to grow a whole forest of light!',
      ],
    },
    gale: {
      id: 'gale',
      name: 'Gale',
      short: '🌪️ Gale',
      powerItem: 'Ancient Lightbearer • Wind',
      isFemale: true,
      accent: '#a3e635',
      glow: 'rgba(163, 230, 53, 0.92)',
      avatar: '/images/ancient/gale.png',
      glb: '/assets/models/ancient-gale.glb',
      greeting: 'Catch the breeze, hero! I’m Gale, Ancient Lightbearer of Wind — soaring on golden-green gusts to carry Moringa seeds across the Earth!',
      tips: [
        'In Chapter 6, Gale summoned a glowing tornado of Moringa leaves to blow the darkness away! 🌪️',
        'Explore the Book, Shop, or Web App — I’ll fly right alongside you!',
      ],
    },
  };

  // Pick initial character: URL ?hero= (from Level 1-5 QR scans!), saved preference, or Sacred Tree
  let activeCharId = (() => {
    try {
      const heroParam = (new URLSearchParams(window.location.search).get('hero') || '').toLowerCase();
      if (heroParam && CHARACTERS[heroParam]) return heroParam;
      const saved = localStorage.getItem(STORAGE_CHAR);
      if (saved && CHARACTERS[saved]) return saved;
    } catch {}
    return 'tree';
  })();

  let soundEnabled = (() => {
    try { return localStorage.getItem(STORAGE_SOUND) !== '0'; } catch { return true; }
  })();
  let sleeping = (() => {
    try { return localStorage.getItem(STORAGE_SLEEP) === '1'; } catch { return false; }
  })();
  let parked = (window.innerWidth < 768) || /^\/play\/(admin|recipes)/i.test(window.location.pathname);
  const _urlQs = (() => {
    try { return new URLSearchParams(window.location.search); } catch { return null; }
  })();
  const _hasLaserQs = Boolean(_urlQs && _urlQs.has('laser'));
  const _hasCollisionQs = Boolean(_urlQs && (_urlQs.has('collision') || _urlQs.has('immersion')));
  const _hasEdgeScrollQs = Boolean(_urlQs && _urlQs.has('edgescroll'));
  let lasersEnabled = (() => {
    try {
      if (_hasLaserQs) return _urlQs.get('laser') === '1';
      return localStorage.getItem('is_li_laser_enabled') === '1';
    } catch {
      return false;
    }
  })();
  let collisionFlowEnabled = (() => {
    try {
      if (_hasCollisionQs) return _urlQs.get('collision') === '1' || _urlQs.get('immersion') === '1';
      return localStorage.getItem('is_li_collision_enabled') === '1';
    } catch {
      return false;
    }
  })();
  let edgeAutoScrollEnabled = (() => {
    try {
      if (_hasEdgeScrollQs) return _urlQs.get('edgescroll') === '1';
      return localStorage.getItem('is_li_edge_scroll_enabled') === '1';
    } catch {
      return false;
    }
  })();
  let hoverInfoEnabled = (() => {
    try {
      return localStorage.getItem('is_li_hover_info_enabled') !== '0';
    } catch {
      return true;
    }
  })();

  function applyCompanionSettings(next, persistLocal = true) {
    if (!next || typeof next !== 'object') return;
    if (typeof next.lasersEnabled === 'boolean') {
      lasersEnabled = next.lasersEnabled;
      if (persistLocal) {
        try { localStorage.setItem('is_li_laser_enabled', lasersEnabled ? '1' : '0'); } catch {}
      }
    }
    if (typeof next.collisionFlowEnabled === 'boolean') {
      collisionFlowEnabled = next.collisionFlowEnabled;
      if (persistLocal) {
        try { localStorage.setItem('is_li_collision_enabled', collisionFlowEnabled ? '1' : '0'); } catch {}
      }
    }
    if (typeof next.edgeAutoScrollEnabled === 'boolean') {
      edgeAutoScrollEnabled = next.edgeAutoScrollEnabled;
      if (persistLocal) {
        try { localStorage.setItem('is_li_edge_scroll_enabled', edgeAutoScrollEnabled ? '1' : '0'); } catch {}
      }
    }
    if (typeof next.hoverInfoEnabled === 'boolean') {
      hoverInfoEnabled = next.hoverInfoEnabled;
      if (persistLocal) {
        try { localStorage.setItem('is_li_hover_info_enabled', hoverInfoEnabled ? '1' : '0'); } catch {}
      }
    }
    try {
      window.dispatchEvent(new CustomEvent('ismoringa:companion-settings', {
        detail: { lasersEnabled, collisionFlowEnabled, edgeAutoScrollEnabled, hoverInfoEnabled },
      }));
    } catch {}
  }

  // Sync live across browser tabs (e.g. toggling in /play/admin immediately updates open ismoringa.com tabs)
  window.addEventListener('storage', (ev) => {
    if (ev.key === 'is_li_laser_enabled' && !_hasLaserQs) {
      lasersEnabled = ev.newValue === '1';
    } else if (ev.key === 'is_li_collision_enabled' && !_hasCollisionQs) {
      collisionFlowEnabled = ev.newValue === '1';
    } else if (ev.key === 'is_li_edge_scroll_enabled' && !_hasEdgeScrollQs) {
      edgeAutoScrollEnabled = ev.newValue === '1';
    } else if (ev.key === 'is_li_hover_info_enabled') {
      hoverInfoEnabled = ev.newValue !== '0';
    }
  });

  // Hydrate site-wide Admin settings asynchronously (URL query params still win for testing)
  try {
    fetch('/.netlify/functions/companion-settings', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (!cfg || !cfg.ok) return;
        applyCompanionSettings({
          lasersEnabled: _hasLaserQs ? lasersEnabled : Boolean(cfg.lasersEnabled),
          collisionFlowEnabled: _hasCollisionQs ? collisionFlowEnabled : Boolean(cfg.collisionFlowEnabled),
          hoverInfoEnabled: cfg.hoverInfoEnabled !== false,
        }, false);
      })
      .catch(() => {});
  } catch {}
  let isHovering = false;
  let bubbleTimer = null;
  let activeCtaAction = null;
  let audioCtx = null;

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const isLiteDevice = Boolean(
    conn?.saveData || ['slow-2g', '2g', '3g'].includes(conn?.effectiveType)
  );
  const isMobile = () => window.innerWidth <= 768;

  // Inject scoped styles (GPU-only transforms, scalloped cloud, rising pollen embers)
  const style = document.createElement('style');
  style.textContent = `
    #is-moringa-companion {
      position: fixed;
      z-index: 120;
      left: 0; top: 0;
      pointer-events: none;
      user-select: none;
      will-change: transform;
      font-family: 'Helvetica Neue', Arial, sans-serif;
    }
    #is-moringa-companion.smooth-dock {
      transition: transform 0.48s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mc-orb-btn {
      position: relative;
      pointer-events: auto;
      background: transparent;
      border: none;
      padding: 0;
      cursor: grab;
      outline: none;
      perspective: 520px;
      transform-style: preserve-3d;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mc-orb-btn:active { cursor: grabbing; }
    .mc-stage {
      position: relative;
      width: 138px;
      height: 162px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      transform-style: preserve-3d;
      transition: transform 0.18s ease-out;
    }
    @media (max-width: 768px) {
      .mc-stage { width: 72px; height: 84px; }
    }
    .mc-stage.twirl {
      animation: mcGentleHop 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes mcGentleHop {
      0% { transform: translateY(0) scale(1); }
      45% { transform: translateY(-10px) scale(1.08); }
      100% { transform: translateY(0) scale(1); }
    }
    .mc-avatar-ring {
      position: relative;
      width: 68px;
      height: 68px;
      border-radius: 9999px;
      border: 2.5px solid #f6c945;
      background: radial-gradient(circle at 35% 25%, #22543d, #0b2419);
      box-shadow: 0 0 22px var(--mc-glow, rgba(72,187,120,0.85)), 0 8px 20px rgba(0,0,0,0.35);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: mcFloat 3.4s ease-in-out infinite;
    }
    @media (max-width: 768px) {
      .mc-avatar-ring { width: 52px; height: 52px; }
    }
    .mc-avatar-ring img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .mc-model-wrap {
      width: 138px;
      height: 162px;
      flex-shrink: 0;
      display: none;
      pointer-events: none;
    }
    .mc-model-wrap model-viewer {
      width: 100%;
      height: 100%;
      background: transparent;
      --poster-color: transparent;
      filter: drop-shadow(0 8px 18px rgba(11, 36, 25, 0.45));
    }
    .mc-flight-trail {
      position: fixed;
      width: 7px;
      height: 7px;
      border-radius: 9999px;
      background: radial-gradient(circle, #fef08a, #48bb78);
      box-shadow: 0 0 10px rgba(246, 201, 69, 0.9);
      pointer-events: none;
      z-index: 114;
      animation: mcTrailFade 0.65s ease-out forwards;
    }
    @keyframes mcTrailFade {
      0% { opacity: 0.85; transform: scale(1); }
      100% { opacity: 0; transform: scale(0.15) translateY(-10px); }
    }
    /* 💡 Deeper Dive Idea Bulb Modal (TrueSpark 1-for-1) */
    #mc-idea-modal {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(6, 20, 14, 0.78);
      backdrop-filter: blur(6px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      font-family: 'Helvetica Neue', Arial, sans-serif;
    }
    #mc-idea-modal.open { display: flex; }
    .mc-idea-card {
      position: relative;
      max-width: 390px;
      width: 100%;
      border-radius: 22px;
      background: linear-gradient(180deg, #0b2419 0%, #153d2a 55%, #091c13 100%);
      border: 2px solid rgba(246, 201, 69, 0.72);
      padding: 1.35rem;
      color: #fff;
      box-shadow: 0 24px 54px rgba(0, 0, 0, 0.55);
      text-align: left;
    }
    .mc-idea-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 28px;
      height: 28px;
      border-radius: 9999px;
      border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.1);
      color: #fff;
      font-weight: 800;
      cursor: pointer;
    }
    .mc-idea-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
    }
    .mc-idea-icon {
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: linear-gradient(135deg, #fde047, #f59e0b, #ea580c);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      box-shadow: 0 0 20px rgba(251, 191, 36, 0.65);
      flex-shrink: 0;
    }
    .mc-idea-eyebrow {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #f6c945;
      margin-bottom: 2px;
    }
    .mc-idea-title {
      font-size: 16px;
      font-weight: 800;
      color: #fff;
      margin: 0;
    }
    .mc-idea-bullets {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 14px;
      font-size: 13px;
      line-height: 1.55;
      color: #e2e8f0;
    }
    .mc-idea-bullets p { margin: 0 0 8px; }
    .mc-idea-bullets p:last-child { margin-bottom: 0; }
    .mc-idea-footer {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    @keyframes mcFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }
    .mc-ember {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 9999px;
      background: radial-gradient(circle, #fffbeb 0%, #f6c945 55%, #f59e0b 100%);
      box-shadow: 0 0 12px #fde047, 0 0 20px rgba(72, 187, 120, 0.85);
      pointer-events: none;
      z-index: 30;
      animation: mcEmberRise 2.1s ease-in infinite;
    }
    .mc-ember.e2 { left: 16%; animation-delay: 0.35s; width: 5px; height: 5px; background: radial-gradient(circle, #fef08a, #48bb78); }
    .mc-ember.e3 { left: 82%; animation-delay: 0.7s; width: 7px; height: 7px; }
    .mc-ember.e4 { left: 30%; animation-delay: 1.05s; width: 4px; height: 4px; background: radial-gradient(circle, #fff, #fb923c); }
    .mc-ember.e5 { left: 68%; animation-delay: 1.35s; width: 6px; height: 6px; background: radial-gradient(circle, #fef08a, #f59e0b); }
    .mc-ember.e6 { left: 48%; animation-delay: 1.7s; width: 5px; height: 5px; background: radial-gradient(circle, #d9f99d, #48bb78); }
    .mc-ember.e7 { left: 10%; animation-delay: 0.9s; width: 4.5px; height: 4.5px; }
    .mc-ember.e8 { left: 88%; animation-delay: 1.55s; width: 4.5px; height: 4.5px; background: radial-gradient(circle, #fff, #f6c945); }
    .mc-flame-corona {
      position: absolute;
      inset: 8px 10px 14px 10px;
      border-radius: 9999px;
      background: radial-gradient(circle, rgba(250, 204, 21, 0.32) 0%, rgba(72, 187, 120, 0.22) 48%, rgba(251, 146, 60, 0) 75%);
      filter: blur(10px);
      pointer-events: none;
      z-index: 0;
      animation: mcCoronaPulse 2.8s ease-in-out infinite;
    }
    @keyframes mcCoronaPulse {
      0%, 100% { transform: scale(0.95); opacity: 0.72; }
      50% { transform: scale(1.12); opacity: 1; }
    }
    @keyframes mcEmberRise {
      0% { opacity: 0; transform: translate3d(0, 18px, 0) scale(0.5); }
      28% { opacity: 1; }
      75% { opacity: 0.85; transform: translate3d(6px, -36px, 0) scale(0.95); }
      100% { opacity: 0; transform: translate3d(-4px, -62px, 0) scale(0.15); }
    }
    .mc-name-pill {
      position: absolute;
      bottom: -4px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(11, 36, 25, 0.92);
      border: 1px solid #f6c945;
      color: #fef3c7;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 9999px;
      white-space: nowrap;
      letter-spacing: 0.04em;
      box-shadow: 0 3px 10px rgba(0,0,0,0.35);
    }

    /* Scalloped Puffy Cloud Thought Bubble (TrueSpark Crown Emerge -> Read -> Absorb Physics + Safe Zone + z-40 Head Clearance) */
    #mc-thought-bubble {
      position: absolute;
      bottom: 218px;
      right: -12px;
      width: 396px;
      max-width: calc(100vw - 24px);
      z-index: 40;
      pointer-events: auto;
      touch-action: pan-y;
      color: #fff;
      opacity: 0.98;
      transform-origin: bottom right;
      transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1), transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #mc-orb-btn {
      position: relative;
      z-index: 30;
      touch-action: pan-y;
    }
    #is-moringa-companion.mc-ducking .mc-stage {
      transform: translateY(26px) scale(0.86);
      transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #is-moringa-companion.mc-form-backoff {
      opacity: 0.22;
      pointer-events: none;
      transition: opacity 220ms ease, transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    @media (max-width: 768px) {
      #is-moringa-companion {
        max-width: 112px;
      }
      #mc-thought-bubble {
        bottom: 138px;
        width: min(344px, calc(100vw - 20px));
        max-width: calc(100vw - 20px);
        transform-origin: bottom center;
      }
      #mc-thought-bubble .mc-cloud-inner {
        padding: 20px 24px 18px 24px;
      }
      .mc-dock-bar {
        gap: 4px;
        max-width: 112px;
        width: 112px;
        justify-content: center;
      }
      #mc-being-scroll-up,
      #mc-being-scroll-down {
        display: none !important;
      }
      .mc-dock-ask {
        padding: 3px 7px;
        font-size: 9px;
        white-space: nowrap;
        max-width: 84px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .mc-dock-circle {
        width: 20px;
        height: 20px;
        font-size: 9px;
        flex-shrink: 0;
      }
      .mc-powered-by {
        font-size: 7.5px;
        max-width: 112px;
        width: 112px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
        box-sizing: border-box;
      }
    }
    #mc-thought-bubble:hover,
    #mc-thought-bubble:focus-within {
      opacity: 1;
    }
    #mc-thought-bubble.mc-hidden {
      opacity: 0;
      pointer-events: none;
      transform: translate3d(0, 18px, 0) scale(0.28);
    }
    #mc-thought-bubble.flip-right {
      right: auto;
      left: 0px;
      transform-origin: bottom left;
    }
    #mc-thought-bubble.flip-down {
      bottom: auto;
      top: 214px;
      transform-origin: top right;
    }
    #mc-thought-bubble.flip-right.flip-down {
      transform-origin: top left;
    }
    .mc-cloud-inner {
      position: relative;
      padding: 32px 46px 30px 46px;
    }
    .mc-qa-row {
      display: flex;
      gap: 5px;
      margin: 0 0 6px;
    }
    .mc-qa-input {
      flex: 1;
      min-width: 0;
      padding: 6px 10px;
      border-radius: 9999px;
      border: 1px solid rgba(246, 201, 69, 0.45);
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      font-size: 11px;
      outline: none;
    }
    .mc-qa-input::placeholder { color: rgba(226, 232, 240, 0.78); }
    .mc-qa-input:focus { border-color: #f6c945; background: rgba(255, 255, 255, 0.18); }
    .mc-qa-send {
      padding: 6px 11px;
      border-radius: 9999px;
      border: 1px solid #f6c945;
      background: rgba(72, 187, 120, 0.42);
      color: #fef3c7;
      font-size: 10.5px;
      font-weight: 800;
      cursor: pointer;
      flex-shrink: 0;
    }
    .mc-powered-by {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin-top: 4px;
      padding: 3px 9px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(2, 6, 23, 0.9);
      color: #e2e8f0;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-decoration: none;
      pointer-events: auto;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
      transition: transform 140ms ease, border-color 140ms ease, color 140ms ease;
    }
    .mc-powered-by:hover {
      border-color: #f6c945;
      color: #fef08a;
      transform: translateY(-1px);
    }
    .mc-cloud-svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      filter: drop-shadow(0 12px 26px rgba(11, 36, 25, 0.45));
    }
    .mc-trail-dot {
      position: absolute;
      border-radius: 9999px;
      background: #0b2419;
      border: 2.5px solid var(--mc-accent, #f6c945);
      pointer-events: none;
    }
    .mc-wake-pill {
      display: none;
      margin-top: 6px;
      padding: 5px 12px;
      border-radius: 9999px;
      border: 1.5px solid var(--mc-accent, #f6c945);
      background: rgba(6, 36, 25, 0.92);
      color: #fef3c7;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.03em;
      cursor: pointer;
      pointer-events: auto;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.38);
      transition: transform 150ms ease, background 150ms ease;
    }
    .mc-wake-pill:hover { transform: scale(1.06); background: rgba(16, 80, 52, 0.96); }
    #is-moringa-companion.mc-minimized .mc-wake-pill { display: inline-flex; align-items: center; gap: 4px; }
    .mc-cloud-content {
      position: relative;
      z-index: 10;
      text-align: left;
    }
    .mc-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      margin-bottom: 5px;
      padding-left: 26px;
    }
    .mc-mood-label {
      display: flex;
      align-items: center;
      gap: 5px;
      min-width: 0;
      flex: 1;
      font-size: 10px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #f6c945;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    #mc-mood-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: block;
    }
    .mc-pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 9999px;
      background: #48bb78;
      box-shadow: 0 0 8px #48bb78;
    }
    .mc-micro-controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .mc-micro-btn {
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      border: 1px solid rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.1);
      color: #fff;
      font-size: 11px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 140ms ease, transform 120ms ease;
    }
    .mc-micro-btn:hover { background: rgba(255,255,255,0.24); }
    .mc-micro-btn:active { transform: scale(0.92); }
    .mc-micro-btn.mic-live {
      background: rgba(225, 29, 72, 0.75);
      border-color: #fda4af;
    }
    #mc-thought-text {
      font-size: 12.5px;
      line-height: 1.48;
      font-weight: 600;
      color: #f8fafc;
      margin: 0 0 10px;
      cursor: pointer;
    }
    /* Power-Flow Character Morph Bar */
    .mc-morph-row {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 6px;
    }
    .mc-morph-pill {
      padding: 3px 7px;
      border-radius: 9999px;
      border: 1px solid rgba(217, 249, 157, 0.35);
      background: rgba(255,255,255,0.08);
      color: #e2e8f0;
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
      transition: all 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .mc-morph-pill:hover { background: rgba(72,187,120,0.3); color: #fff; }
    .mc-morph-pill.active {
      background: linear-gradient(135deg, #2f855a, #48bb78);
      border-color: #f6c945;
      color: #fff;
    }
    /* Direct Close Bar (Robert Herjavec Pillar 2) */
    .mc-close-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .mc-cta-primary {
      padding: 6px 11px;
      border-radius: 10px;
      border: 1px solid #f6c945;
      background: linear-gradient(135deg, #2f855a, #1e6b45);
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      text-decoration: none;
      cursor: pointer;
      transition: transform 120ms ease, filter 150ms ease;
    }
    .mc-cta-primary:hover { filter: brightness(1.1); }
    .mc-cta-primary:active { transform: scale(0.97); }
    .mc-cta-secondary {
      padding: 6px 10px;
      border-radius: 10px;
      border: 1px solid rgba(246, 201, 69, 0.45);
      background: rgba(255,255,255,0.1);
      color: #fef3c7;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
    }
    /* Floating Glowing 💡 Idea Bulb perched on top-left cloud lobe */
    #mc-idea-bulb-wrap {
      position: absolute;
      top: -10px;
      left: 14px;
      z-index: 20;
    }
    #mc-idea-bulb-btn {
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      background: linear-gradient(135deg, #fde047, #f59e0b, #ea580c);
      border: 2px solid #ffffff;
      box-shadow: 0 0 18px rgba(251, 191, 36, 0.95);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      cursor: pointer;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    #mc-idea-bulb-btn:hover { transform: scale(1.1); }
    #mc-idea-bulb-btn:active { transform: scale(0.94); }
    /* Built-in LocalPro-Style Floating Dock Bar below the 3D Being (▲ ▼ 💬 Ask Me · Tap ×) */
    .mc-dock-bar {
      pointer-events: auto;
      margin-top: 2px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
    }
    .mc-dock-circle {
      width: 22px;
      height: 22px;
      border-radius: 9999px;
      border: 1.5px solid rgba(246, 201, 69, 0.72);
      background: rgba(8, 29, 20, 0.9);
      color: #ffffff;
      font-size: 9.5px;
      font-weight: 900;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(8px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.42), 0 0 10px rgba(72, 187, 120, 0.35);
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), background 140ms ease;
    }
    .mc-dock-circle:hover { transform: scale(1.14); background: rgba(21, 61, 42, 0.96); }
    .mc-dock-circle:active { transform: scale(0.94); }
    .mc-dock-ask {
      border-radius: 9999px;
      border: 1.5px solid rgba(246, 201, 69, 0.62);
      background: rgba(8, 29, 20, 0.92);
      color: #fef08a;
      padding: 4px 10px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.02em;
      cursor: pointer;
      backdrop-filter: blur(8px);
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.45), 0 0 12px rgba(246, 201, 69, 0.25);
      transition: transform 140ms ease, background 140ms ease;
      white-space: nowrap;
    }
    .mc-dock-ask:hover { transform: scale(1.05); background: rgba(21, 61, 42, 0.98); }
    .mc-dock-dismiss {
      width: 21px;
      height: 21px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      background: rgba(8, 29, 20, 0.88);
      color: #cbd5e1;
      font-size: 11px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(8px);
      transition: color 140ms ease, transform 140ms ease;
    }
    .mc-dock-dismiss:hover { color: #fff; transform: scale(1.1); }
    /* LocalPro Studio Pretty Action Pills Row inside Thought Cloud */
    .mc-studio-pills {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      margin: 6px 0 7px;
    }
    .mc-sp-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      border-radius: 9999px;
      padding: 4px 10px;
      font-size: 10.5px;
      font-weight: 800;
      cursor: pointer;
      transition: transform 140ms cubic-bezier(0.22, 1, 0.36, 1), filter 140ms ease, background 140ms ease;
    }
    .mc-sp-pill:hover { transform: translateY(-1px) scale(1.04); }
    .mc-sp-pill:active { transform: scale(0.95); }
    .mc-sp-gold {
      border: none;
      background: linear-gradient(135deg, #fde047, #f6c945);
      color: #081d14;
      box-shadow: 0 3px 10px rgba(246, 201, 69, 0.42);
    }
    .mc-sp-glass {
      border: 1px solid rgba(255, 255, 255, 0.26);
      background: rgba(255, 255, 255, 0.11);
      color: #ffffff;
    }
    .mc-sp-glass:hover { background: rgba(255, 255, 255, 0.2); }
    .mc-sp-amber {
      border: 1px solid rgba(246, 201, 69, 0.52);
      background: rgba(246, 201, 69, 0.16);
      color: #fef08a;
    }
    .mc-sp-amber:hover { background: rgba(246, 201, 69, 0.26); }
    .mc-sp-emerald {
      border: 1px solid rgba(72, 187, 120, 0.55);
      background: rgba(72, 187, 120, 0.16);
      color: #86efac;
    }
    .mc-sp-emerald:hover { background: rgba(72, 187, 120, 0.28); }
    /* Bouncing Neon Impact Orb at Laser Endpoint (LocalPro Studio 1-for-1) */
    .mc-laser-orb {
      position: fixed;
      width: 36px;
      height: 36px;
      margin-left: -18px;
      margin-top: -18px;
      border-radius: 9999px;
      border: 2px solid #f6c945;
      background: rgba(8, 29, 20, 0.92);
      box-shadow: 0 0 24px rgba(246, 201, 69, 0.9), 0 0 12px rgba(72, 187, 120, 0.85);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      pointer-events: none;
      z-index: 192;
      animation: mcOrbBounce 0.75s ease-in-out infinite;
    }
    @keyframes mcOrbBounce {
      0%, 100% { transform: translateY(0) scale(1); }
      50% { transform: translateY(-7px) scale(1.08); }
    }
    /* Interactive Object & Book React-Back Animations when hit by 3D Laser */
    .mc-book-react {
      transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), filter 0.36s ease !important;
      transform: perspective(760px) rotateY(-9deg) rotateX(4deg) translateY(-8px) scale(1.04) !important;
      filter: drop-shadow(0 0 22px rgba(246, 201, 69, 0.92)) drop-shadow(0 0 38px rgba(72, 187, 120, 0.68)) !important;
    }
    .mc-obj-react {
      transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), filter 0.32s ease !important;
      transform: translateY(-5px) scale(1.025) !important;
      filter: drop-shadow(0 0 16px rgba(246, 201, 69, 0.72)) !important;
    }
    .mc-spark-burst {
      position: fixed;
      pointer-events: none;
      z-index: 195;
      font-size: 16px;
      line-height: 1;
      will-change: transform, opacity;
      animation: mcSparkFly 1.15s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes mcSparkFly {
      0% { opacity: 0; transform: translate(0, 0) scale(0.5) rotate(0deg); }
      20% { opacity: 1; transform: translate(var(--sx1), var(--sy1)) scale(1.15) rotate(12deg); }
      100% { opacity: 0; transform: translate(var(--sx2), var(--sy2)) scale(0.35) rotate(-18deg); }
    }
    @media (prefers-reduced-motion: reduce) {
      .mc-avatar-ring, .mc-ember, .mc-stage.twirl { animation: none !important; }
    }
  `;
  document.head.appendChild(style);

  // Build Companion DOM
  const root = document.createElement('div');
  root.id = 'is-moringa-companion';
  const isAppPage = /app\.html/i.test(window.location.pathname);
  const primaryCtaHref = isAppPage ? '#early-access' : AMAZON_URL;
  const primaryCtaText = isAppPage ? '🚀 Reserve Early Access →' : '📖 Get Book on Amazon →';
  const primaryCtaTarget = isAppPage ? '' : 'target="_blank" rel="noopener noreferrer"';

  root.innerHTML = `
    <div id="mc-thought-bubble" class="mc-hidden">
      <div class="mc-cloud-inner">
        <svg viewBox="0 0 360 280" preserveAspectRatio="none" class="mc-cloud-svg" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="mcCloudBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#081d14" />
              <stop offset="52%" stop-color="#113323" />
              <stop offset="100%" stop-color="#071911" />
            </linearGradient>
          </defs>
          <path d="M54 256 C20 256 6 226 12 188 C2 162 8 114 28 94 C22 54 48 18 82 22 C104 4 146 2 172 18 C198 2 244 4 268 24 C300 18 332 48 330 88 C354 106 360 152 346 188 C354 226 330 258 296 258 C274 274 238 274 216 262 C192 276 152 276 128 262 C104 274 72 272 54 256 Z" fill="url(#mcCloudBg)" stroke="#f6c945" stroke-width="3.2" stroke-linejoin="round" />
        </svg>
        <span class="mc-trail-dot" aria-hidden="true" style="right:36px;bottom:-12px;width:14px;height:14px;"></span>
        <span class="mc-trail-dot" aria-hidden="true" style="right:24px;bottom:-24px;width:9px;height:9px;"></span>
        <span class="mc-trail-dot" aria-hidden="true" style="right:17px;bottom:-33px;width:5px;height:5px;background:#f6c945;"></span>

        <div class="mc-cloud-content">
          <div class="mc-header-row">
            <div class="mc-mood-label">
              <span class="mc-pulse-dot"></span>
              <span id="mc-mood-name">Sacred Moringa Tree</span>
            </div>
            <div class="mc-micro-controls">
              <button id="mc-btn-sound" class="mc-micro-btn" type="button" title="Mute / Unmute Chime">${soundEnabled ? '🔊' : '🔇'}</button>
              <button id="mc-btn-voice" class="mc-micro-btn" type="button" title="Ask by Voice (Live Mic)">🎙️</button>
              <button id="mc-btn-park" class="mc-micro-btn" type="button" title="Pin / Resume Free-Flight">📌</button>
              <button id="mc-btn-close" class="mc-micro-btn" type="button" title="Close thought">&times;</button>
            </div>
          </div>
          <p id="mc-thought-text"></p>
          <div class="mc-studio-pills">
            <button id="mc-btn-laser-tour" type="button" class="mc-sp-pill mc-sp-gold" title="Start 3D Auto-Scroll Laser Tour">🎯 Laser Tour</button>
            <button id="mc-btn-scroll-up" type="button" class="mc-sp-pill mc-sp-glass" title="Scroll Page Up with Laser">⬆️ Up</button>
            <button id="mc-btn-scroll-down" type="button" class="mc-sp-pill mc-sp-amber" title="Scroll Page Down with Laser">⬇️ Down</button>
            <button id="mc-btn-sleep" type="button" class="mc-sp-pill mc-sp-emerald" title="Rest / Wake Companion">🌙 Rest</button>
          </div>
          <form class="mc-qa-row" id="mc-qa-form">
            <input id="mc-qa-input" class="mc-qa-input" type="text" placeholder="Ask or paste text — I read & laser-scan the page..." autocomplete="off" />
            <button type="submit" class="mc-qa-send">Ask</button>
          </form>
          <div class="mc-morph-row" id="mc-morph-row"></div>
          <div class="mc-close-bar">
            <a href="${primaryCtaHref}" ${primaryCtaTarget} class="mc-cta-primary">${primaryCtaText}</a>
            <button id="mc-btn-interact" type="button" class="mc-cta-secondary">✨ Let&rsquo;s Interact</button>
          </div>
        </div>

        <div id="mc-idea-bulb-wrap">
          <button id="mc-idea-bulb-btn" type="button" title="Tap the Idea Bulb for a Deeper Dive!">💡</button>
        </div>
      </div>
    </div>

    <button id="mc-orb-btn" type="button" class="mc-orb-btn" aria-label="I.S Moringa Living Companion" title="Tap to talk, double-click to resume flight">
      <div id="mc-stage" class="mc-stage">
        <span class="mc-flame-corona" aria-hidden="true"></span>
        <span class="mc-ember" style="top:38%;left:42%;"></span>
        <span class="mc-ember e2" style="top:52%;"></span>
        <span class="mc-ember e3" style="top:46%;"></span>
        <span class="mc-ember e4" style="top:64%;"></span>
        <span class="mc-ember e5" style="top:58%;"></span>
        <span class="mc-ember e6" style="top:30%;"></span>
        <span class="mc-ember e7" style="top:44%;"></span>
        <span class="mc-ember e8" style="top:50%;"></span>
        <div id="mc-model-wrap" class="mc-model-wrap"></div>
        <div id="mc-avatar-ring" class="mc-avatar-ring">
          <img id="mc-avatar-img" src="/images/sacred-living-tree-concept.webp" alt="Sacred Moringa Tree" />
        </div>
        <span id="mc-name-pill" class="mc-name-pill">Sacred Tree</span>
      </div>
    </button>
    <div class="mc-dock-bar" aria-label="3D Companion Quick Controls">
      <button id="mc-being-scroll-up" type="button" class="mc-dock-circle" title="Scroll Page Up with 3D Guide" aria-label="Scroll Page Up">▲</button>
      <button id="mc-being-scroll-down" type="button" class="mc-dock-circle" title="Scroll Page Down with 3D Guide" aria-label="Scroll Page Down">▼</button>
      <button id="mc-dock-ask-btn" type="button" class="mc-dock-ask" title="Toggle Thought Cloud">💬 Ask Me · Tap</button>
      <button id="mc-dock-hide-btn" type="button" class="mc-dock-dismiss" title="Rest 3D Guide" aria-label="Rest 3D Guide">&times;</button>
    </div>
    ${IS_WHITE_LABEL ? '' : `<div style="text-align:center;"><a href="${POWERED_BY_URL}" target="_blank" rel="noopener noreferrer" class="mc-powered-by" title="Want a 3D Living Guide on YOUR book or business website? Tap to test it live on your URL in 15 seconds!">⚡ Powered by Local Pro I.S L.I</a></div>`}
  `;
  document.body.appendChild(root);

  // Deeper Dive Idea Bulb Modal (1-for-1 TrueSpark #ts-spark-idea-modal)
  const ideaModal = document.createElement('div');
  ideaModal.id = 'mc-idea-modal';
  ideaModal.innerHTML = `
    <div class="mc-idea-card" role="dialog" aria-modal="true" aria-labelledby="mc-idea-title">
      <button type="button" id="mc-idea-close" class="mc-idea-close" aria-label="Close insight">&times;</button>
      <div class="mc-idea-head">
        <div class="mc-idea-icon">💡</div>
        <div>
          <div class="mc-idea-eyebrow">LIGHTBEARER IDEA BULB</div>
          <h3 id="mc-idea-title" class="mc-idea-title">I.S Moringa Insight</h3>
        </div>
      </div>
      <div id="mc-idea-bullets" class="mc-idea-bullets"></div>
      <div class="mc-idea-footer">
        <a href="${primaryCtaHref}" ${primaryCtaTarget} class="mc-cta-primary">${primaryCtaText}</a>
        <button type="button" id="mc-idea-gotit" class="mc-cta-secondary">Got it ✨</button>
      </div>
    </div>
  `;
  document.body.appendChild(ideaModal);
  const closeIdeaModal = () => ideaModal.classList.remove('open');
  document.getElementById('mc-idea-close').addEventListener('click', closeIdeaModal);
  document.getElementById('mc-idea-gotit').addEventListener('click', closeIdeaModal);
  ideaModal.addEventListener('click', (e) => { if (e.target === ideaModal) closeIdeaModal(); });

  const bubble = document.getElementById('mc-thought-bubble');
  const moodNameEl = document.getElementById('mc-mood-name');
  const thoughtTextEl = document.getElementById('mc-thought-text');
  const morphRow = document.getElementById('mc-morph-row');
  const orbBtn = document.getElementById('mc-orb-btn');
  const stage = document.getElementById('mc-stage');
  const avatarRing = document.getElementById('mc-avatar-ring');
  const avatarImg = document.getElementById('mc-avatar-img');
  const modelWrap = document.getElementById('mc-model-wrap');
  const namePill = document.getElementById('mc-name-pill');
  const btnVoice = document.getElementById('mc-btn-voice');
  const btnPark = document.getElementById('mc-btn-park');
  const btnSound = document.getElementById('mc-btn-sound');
  const btnSleep = document.getElementById('mc-btn-sleep');
  const btnClose = document.getElementById('mc-btn-close');
  const btnScrollUp = document.getElementById('mc-btn-scroll-up');
  const btnScrollDown = document.getElementById('mc-btn-scroll-down');
  const btnLaserTour = document.getElementById('mc-btn-laser-tour');
  const btnInteract = document.getElementById('mc-btn-interact');
  const btnIdeaBulb = document.getElementById('mc-idea-bulb-btn');

  // ⚡ Live Golden-Emerald Moringa Laser Beam System (1-for-1 Local Pro Studio / TrueSpark Data Beam)
  let laserOverlay = null;
  let laserOrbEl = null;
  let laserRaf = null;
  let laserStopTimer = null;
  let activeHaloEl = null;

  function clearLaserAndHalo() {
    if (laserRaf) { cancelAnimationFrame(laserRaf); laserRaf = null; }
    if (laserStopTimer) { clearTimeout(laserStopTimer); laserStopTimer = null; }
    if (laserOverlay) { laserOverlay.remove(); laserOverlay = null; }
    if (laserOrbEl) { laserOrbEl.remove(); laserOrbEl = null; }
    if (activeHaloEl) {
      activeHaloEl.style.boxShadow = activeHaloEl._mcPrevShadow || '';
      activeHaloEl.style.transition = activeHaloEl._mcPrevTrans || '';
      activeHaloEl = null;
    }
    // Smoothly return 3D character to front-facing gaze after laser stops
    if (activeMv) activeMv.setAttribute('camera-orbit', '0deg 84deg 108%');
    if (modelWrap) modelWrap.style.transform = '';
  }

  function fireMoringaLaser(targetEl, durationMs = 2600, orbIcon = '🌿') {
    clearLaserAndHalo();
    if (!lasersEnabled || !targetEl || isLiteDevice) return;
    if (/login\.html/i.test(window.location.pathname) || /^(INPUT|TEXTAREA|SELECT|LABEL)$/i.test(targetEl.tagName)) return;
    activeHaloEl = targetEl;
    targetEl._mcPrevShadow = targetEl.style.boxShadow || '';
    targetEl._mcPrevTrans = targetEl.style.transition || '';
    targetEl.style.transition = 'box-shadow 0.25s ease';
    targetEl.style.boxShadow = '0 0 0 3px rgba(246,201,69,0.95), 0 0 28px rgba(72,187,120,0.85)';

    const orb = document.createElement('div');
    orb.className = 'mc-laser-orb';
    orb.textContent = orbIcon;
    document.body.appendChild(orb);
    laserOrbEl = orb;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'mc-laser-overlay';
    svg.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:190;overflow:visible;';
    svg.innerHTML = `
      <defs>
        <linearGradient id="mcLaserGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.98" />
          <stop offset="50%" stop-color="#48bb78" stop-opacity="0.95" />
          <stop offset="100%" stop-color="#f6c945" stop-opacity="0.98" />
        </linearGradient>
        <filter id="mcLaserGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.5" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <line id="mc-laser-aura" stroke="url(#mcLaserGrad)" stroke-width="10" stroke-linecap="round" opacity="0.48" filter="url(#mcLaserGlow)" />
      <line id="mc-laser-core" stroke="#fffbeb" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="14 8" />
      <circle id="mc-laser-impact" r="10" fill="none" stroke="#f6c945" stroke-width="3" filter="url(#mcLaserGlow)" />
      <circle id="mc-laser-dot" r="4.5" fill="#fef08a" />
    `;
    document.body.appendChild(svg);
    laserOverlay = svg;

    let dash = 0;
    const aura = svg.querySelector('#mc-laser-aura');
    const core = svg.querySelector('#mc-laser-core');
    const impact = svg.querySelector('#mc-laser-impact');
    const dot = svg.querySelector('#mc-laser-dot');

    function syncBeam() {
      if (!laserOverlay || !targetEl) return;
      const orbR = orbBtn.getBoundingClientRect();
      const tgtR = targetEl.getBoundingClientRect();
      const x1 = orbR.left + orbR.width * 0.5;
      const y1 = orbR.top + orbR.height * 0.36;
      const x2 = Math.max(16, Math.min(window.innerWidth - 16, tgtR.left + tgtR.width * 0.5));
      const y2 = Math.max(16, Math.min(window.innerHeight - 16, tgtR.top + Math.min(tgtR.height * 0.4, 80)));
      [aura, core].forEach((ln) => {
        ln.setAttribute('x1', x1.toFixed(1));
        ln.setAttribute('y1', y1.toFixed(1));
        ln.setAttribute('x2', x2.toFixed(1));
        ln.setAttribute('y2', y2.toFixed(1));
      });
      dash -= 2.2;
      core.setAttribute('stroke-dashoffset', dash.toFixed(1));
      const pulseR = 9 + Math.sin(performance.now() * 0.012) * 5;
      impact.setAttribute('cx', x2.toFixed(1));
      impact.setAttribute('cy', y2.toFixed(1));
      impact.setAttribute('r', pulseR.toFixed(1));
      dot.setAttribute('cx', x2.toFixed(1));
      dot.setAttribute('cy', y2.toFixed(1));
      if (laserOrbEl) {
        laserOrbEl.style.left = `${x2.toFixed(1)}px`;
        laserOrbEl.style.top = `${y2.toFixed(1)}px`;
      }
      // Make the 3D character actively turn & face the exact direction of the laser beam!
      const ldx = x2 - x1;
      const ldy = y2 - y1;
      if (activeMv) {
        const aimYaw = Math.max(-54, Math.min(54, -ldx * 0.088));
        const aimPitch = Math.max(66, Math.min(100, 84 - ldy * 0.032));
        activeMv.setAttribute('camera-orbit', `${aimYaw.toFixed(1)}deg ${aimPitch.toFixed(1)}deg 108%`);
      }
      if (modelWrap) {
        const leanZ = Math.max(-9, Math.min(9, ldx * 0.014));
        modelWrap.style.transform = `rotateZ(${leanZ.toFixed(1)}deg)`;
      }
      laserRaf = requestAnimationFrame(syncBeam);
    }
    laserRaf = requestAnimationFrame(syncBeam);
    laserStopTimer = setTimeout(clearLaserAndHalo, durationMs);
  }

  // 🧠 Live Page DOM Content Indexer (True Content-Aware Reading + Pasted-Text Matching)
  function getLivePageBlocks() {
    const nodes = Array.from(document.querySelectorAll('section, .product-card, .benefit-card, .card-up, .overlay-box, .early-access-wrapper'));
    return nodes
      .map((el) => {
        const heading = el.querySelector('h1,h2,h3,h4')?.textContent?.trim() || '';
        const text = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 320);
        return { el, heading, text, lower: (heading + ' ' + text).toLowerCase() };
      })
      .filter((b) => b.text.length > 20 && !b.el.closest('#is-moringa-companion'));
  }

  function findBestLiveDomMatch(queryText) {
    const words = String(queryText || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    if (!words.length) return null;
    let best = null;
    let bestScore = 0;
    for (const block of getLivePageBlocks()) {
      let score = 0;
      for (const w of words) {
        if (block.lower.includes(w)) score += block.heading.toLowerCase().includes(w) ? 3 : 1;
      }
      if (score > bestScore) {
        bestScore = score;
        best = block;
      }
    }
    return bestScore >= 2 ? best : null;
  }

  // 🎬 3D Auto-Scroll Laser Tour across the current page
  let tourTimers = [];
  function stopLaserTour() {
    tourTimers.forEach((t) => clearTimeout(t));
    tourTimers = [];
  }
  function startAutoScrollLaserTour() {
    stopLaserTour();
    const sections = Array.from(document.querySelectorAll('section, .early-access-wrapper, .parallax-strip'))
      .filter((el) => !el.closest('#is-moringa-companion') && el.getBoundingClientRect().height > 60)
      .slice(0, 5);
    if (!sections.length) return;
    speakThought('⚡ Starting your 3D Auto-Scroll Laser Tour! Sit back while I glide down the page and highlight every section for you…', { durationMs: 3600 });
    sections.forEach((sec, idx) => {
      const t = setTimeout(() => {
        sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const heading = sec.querySelector('h1,h2,h3')?.textContent?.trim() || 'this section';
        const snippet = (sec.querySelector('p')?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
        setTimeout(() => {
          fireMoringaLaser(sec, 3400);
          const isLast = idx === sections.length - 1;
          const msg = isLast
            ? `✨ That’s "${heading}"! Ready to awaken your light? Tap the green button below to grab the book or join VIP Early Access!`
            : `⚡ Scanning "${heading}" — ${snippet || 'Explore this part of the I.S Moringa Lightbearer experience!'}`;
          speakThought(msg, { durationMs: isLast ? 9500 : 4200 });
        }, 480);
      }, idx * 4500 + 600);
      tourTimers.push(t);
    });
  }

  function scrollPageWithLaser(direction) {
    stopLaserTour();
    const delta = Math.round(window.innerHeight * 0.72) * (direction === 'down' ? 1 : -1);
    window.scrollBy({ top: delta, behavior: 'smooth' });
    setTimeout(() => {
      const blocks = getLivePageBlocks();
      const visible = blocks.find((b) => {
        const r = b.el.getBoundingClientRect();
        return r.top >= 40 && r.top <= window.innerHeight * 0.65;
      });
      if (visible) {
        fireMoringaLaser(visible.el, 2200);
        speakThought(`⚡ ${visible.heading || 'Scrolled here'} — ${visible.text.slice(0, 130)}…`, { durationMs: 7500 });
      }
    }, 520);
  }

  btnScrollUp?.addEventListener('click', (e) => { e.stopPropagation(); scrollPageWithLaser('up'); });
  btnScrollDown?.addEventListener('click', (e) => { e.stopPropagation(); scrollPageWithLaser('down'); });
  btnLaserTour?.addEventListener('click', (e) => { e.stopPropagation(); startAutoScrollLaserTour(); });
  document.getElementById('mc-being-scroll-up')?.addEventListener('click', (e) => { e.stopPropagation(); scrollPageWithLaser('up'); });
  document.getElementById('mc-being-scroll-down')?.addEventListener('click', (e) => { e.stopPropagation(); scrollPageWithLaser('down'); });
  document.getElementById('mc-dock-ask-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bubble.classList.contains('mc-hidden')) {
      const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
      speakThought(ch.tips[tipIndex % ch.tips.length], { forceWake: true });
      tipIndex++;
    } else {
      bubble.classList.add('mc-hidden');
    }
  });
  document.getElementById('mc-dock-hide-btn')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sleeping = true;
    try { localStorage.setItem(STORAGE_SLEEP, '1'); } catch {}
    bubble.classList.add('mc-hidden');
    orbBtn.style.opacity = '0.45';
    returnHomePerch();
  });

  // Sparkish Musical Companion Language Synth (1-for-1 from TrueSpark)
  function speakSparkish(text, isFemale) {
    if (!soundEnabled) return 0;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return 0;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const clean = String(text || '').replace(/[^a-zA-Z0-9?! ]/g, '').trim();
      const words = clean.split(/\s+/).filter(Boolean);
      const sylCount = Math.max(3, Math.min(7, Math.ceil(words.length * 0.6) + 1));
      const isQuestion = String(text || '').includes('?');
      const isExcited = String(text || '').includes('!');
      const scale = isFemale
        ? [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]
        : [329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
      let t = audioCtx.currentTime + 0.02;
      for (let i = 0; i < sylCount; i++) {
        const ch = clean.charCodeAt((i * 3) % Math.max(1, clean.length)) || 65;
        let f0 = scale[ch % scale.length];
        if (isExcited) f0 *= 1.07;
        if (isQuestion && i === sylCount - 1) f0 *= 1.22;
        const dur = 0.08 + (ch % 3) * 0.02;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.type = isFemale ? 'triangle' : 'sine';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(f0 * (isFemale ? 2.0 : 1.65), t);
        filter.Q.setValueAtTime(3.0, t);
        const bend = i === sylCount - 1 && isQuestion ? 1.25 : i % 2 === 0 ? 1.1 : 0.92;
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f0 * bend, t + dur * 0.85);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.045, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
        t += dur + 0.03;
      }
      return Math.round((t - audioCtx.currentTime) * 1000);
    } catch {
      return 0;
    }
  }

  // Dynamic Mat_Brand_Iris Runtime Tinting (from DYNAMIC_BRAND_IRIS_EYES_HANDOFF.md)
  function tintModelIris(mv, hex) {
    if (!mv || !mv.model || !hex) return;
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return;
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    for (const mat of mv.model.materials || []) {
      if (mat.name === 'Mat_Brand_Iris' || mat.name === 'Mat_Brand_Iris_Secondary') {
        mat.pbrMetallicRoughness.setBaseColorFactor([r, g, b, 1]);
        mat.setEmissiveFactor([r * 0.55, g * 0.55, b * 0.55]);
      }
    }
  }

  // Progressive persistent <model-viewer> loader (reuses ONE WebGL instance — zero freeze on character switch!)
  let modelViewerLoaded = false;
  let activeMv = null;
  async function tryAttach3DGlb(charObj) {
    if (isLiteDevice || isMobile() || !charObj.glb) {
      modelWrap.style.display = 'none';
      avatarRing.style.display = 'flex';
      return;
    }
    try {
      if (!modelViewerLoaded) {
        modelViewerLoaded = true;
        const s = document.createElement('script');
        s.type = 'module';
        s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
        document.head.appendChild(s);
      }
      const nextSrc = `${charObj.glb}?v=9`;
      if (!activeMv) {
        modelWrap.innerHTML = `<model-viewer src="${nextSrc}" alt="${charObj.name}" autoplay animation-name="Idle_Breathe" camera-orbit="0deg 84deg 108%" field-of-view="34deg" exposure="1.25" environment-image="neutral" disable-zoom interaction-prompt="none" shadow-intensity="0.5"><div slot="progress-bar"></div></model-viewer>`;
        activeMv = modelWrap.querySelector('model-viewer');
        if (activeMv) {
          activeMv.addEventListener('load', () => {
            const cur = CHARACTERS[activeCharId] || CHARACTERS.tree;
            tintModelIris(activeMv, cur.accent);
            const avail = Array.isArray(activeMv.availableAnimations) ? activeMv.availableAnimations : [];
            const clip = avail.includes('Idle_Breathe') ? 'Idle_Breathe' : (avail[0] || 'Idle_Breathe');
            activeMv.setAttribute('animation-name', clip);
            activeMv.animationName = clip;
            if (typeof activeMv.play === 'function') activeMv.play();
          });
          activeMv.addEventListener('error', () => {
            modelWrap.style.display = 'none';
            avatarRing.style.display = 'flex';
          });
        }
      } else {
        activeMv.setAttribute('alt', charObj.name);
        activeMv.setAttribute('src', nextSrc);
        activeMv.setAttribute('animation-name', 'Idle_Breathe');
      }
      modelWrap.style.display = 'block';
      avatarRing.style.display = 'none';
    } catch {
      modelWrap.style.display = 'none';
      avatarRing.style.display = 'flex';
    }
  }

  function renderMorphPills() {
    morphRow.innerHTML = '';
    Object.values(CHARACTERS).forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mc-morph-pill${ch.id === activeCharId ? ' active' : ''}`;
      btn.textContent = ch.short;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectCharacter(ch.id, true);
      });
      morphRow.appendChild(btn);
    });
  }

  function setModelAnimation(clipName) {
    const mv = modelWrap.querySelector('model-viewer');
    if (mv) {
      const avail = Array.isArray(mv.availableAnimations) ? mv.availableAnimations : [];
      const target = avail.length === 0 || avail.includes(clipName) ? clipName : avail[0];
      mv.setAttribute('animation-name', target);
      mv.animationName = target;
      if (typeof mv.play === 'function') mv.play();
    }
  }

  function triggerTwirl() {
    stage.classList.remove('twirl');
    void stage.offsetWidth;
    stage.classList.add('twirl');
    setModelAnimation('Celebrate_Twirl');
    setTimeout(() => setModelAnimation('Idle_Breathe'), 1800);
  }

  function selectCharacter(id, announce = false) {
    if (!CHARACTERS[id]) return;
    activeCharId = id;
    try { localStorage.setItem(STORAGE_CHAR, id); } catch {}
    const ch = CHARACTERS[id];
    root.style.setProperty('--mc-accent', ch.accent);
    const cloudPath = bubble.querySelector('.mc-cloud-svg path');
    if (cloudPath) cloudPath.setAttribute('stroke', ch.accent);
    avatarImg.src = ch.avatar;
    avatarImg.alt = ch.name;
    avatarRing.style.setProperty('--mc-glow', ch.glow);
    namePill.textContent = ch.id === 'tree' ? 'The Great Tree' : ch.name;
    moodNameEl.textContent = ch.id === 'tree' ? 'The Great Tree' : ch.name;
    renderMorphPills();
    tryAttach3DGlb(ch);
    const existingMv = modelWrap.querySelector('model-viewer');
    if (existingMv) tintModelIris(existingMv, ch.accent);
    if (announce) {
      triggerTwirl();
      speakThought(ch.greeting, { durationMs: 9500 });
    }
  }

  function updateCloudFlip() {
    if (isMobile()) {
      // Mobile: mathematically center the Thought Cloud inside the viewport so it NEVER clips left or right!
      bubble.classList.remove('flip-right', 'flip-down');
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const bubbleW = Math.min(344, vw - 20);
      bubble.style.width = `${bubbleW}px`;
      const desiredScreenLeft = Math.max(10, Math.round((vw - bubbleW) / 2));
      bubble.style.left = `${(desiredScreenLeft - curX).toFixed(1)}px`;
      bubble.style.right = 'auto';
      return;
    }
    bubble.style.width = '';
    // TrueSpark Part 2: Wider 430px horizontal threshold & 365px vertical flip-below so top nav stays 100% clear!
    const flipRight = curX < 430;
    const flipDown = curY < 365;
    bubble.classList.toggle('flip-right', flipRight);
    bubble.classList.toggle('flip-down', flipDown);
    if (!flipRight) {
      const rightEdge = curX + 138;
      const overflowRight = rightEdge - (window.innerWidth - 20);
      bubble.style.right = `${Math.max(0, overflowRight)}px`;
      bubble.style.left = 'auto';
    } else {
      const overflowLeft = 16 - curX;
      bubble.style.left = `${Math.max(0, overflowLeft)}px`;
      bubble.style.right = 'auto';
    }
  }

  function speakThought(message, opts = {}) {
    if ((sleeping || isFormBackedOff) && !opts.forceWake) return;
    const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
    moodNameEl.textContent = opts.label || (ch.id === 'tree' ? 'Sacred Tree' : ch.name);
    thoughtTextEl.textContent = message;
    activeCtaAction = typeof opts.onDeeperDive === 'function' ? opts.onDeeperDive : null;
    updateCloudFlip();
    bubble.classList.remove('mc-hidden');
    const speakMs = speakSparkish(message, ch.isFemale) || 1800;
    setModelAnimation('Talk_Whisper');
    setTimeout(() => setModelAnimation('Idle_Breathe'), Math.max(1600, speakMs + 400));

    // TrueSpark Organic Emerge -> Adaptive Read (6.2s - 10.5s) -> Recursive Smart Pause (3.5s) -> Absorb Back Into Mind
    const wordCount = String(message || '').trim().split(/\s+/).filter(Boolean).length || 14;
    const readMs = opts.durationMs || Math.max(6200, Math.min(10500, wordCount * 340 + 2800));
    const scheduleAbsorb = (delay) => {
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => {
        const activeTag = document.activeElement?.tagName || '';
        const typingInsideCloud = document.activeElement && bubble.contains(document.activeElement) && (activeTag === 'INPUT' || activeTag === 'TEXTAREA');
        if (bubble.matches(':hover') || typingInsideCloud) {
          scheduleAbsorb(3500);
          return;
        }
        bubble.classList.add('mc-hidden');
        setModelAnimation('Idle_Breathe');
      }, delay);
    };
    scheduleAbsorb(readMs);
  }

  // Free-Flight Physics (TrueSpark 1-for-1: critically-damped lerp, holds still < 105px, viewport-clamped home perch)
  function homeCoords() {
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const isPlayApp = /^\/play\b/i.test(window.location.pathname);
    const padX = isMobile() ? 120 : 224;
    const padY = isMobile() ? (isPlayApp ? 202 : 138) : 216;
    return {
      x: Math.max(8, vw - padX),
      y: Math.max(80, window.innerHeight - padY),
    };
  }
  const initHome = homeCoords();
  let curX = initHome.x;
  let curY = initHome.y;
  let targetX = curX;
  let targetY = curY;
  let pointerX = curX;
  let pointerY = curY;
  let dragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  function applyPosition() {
    root.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
  }
  applyPosition();

  function returnHomePerch() {
    const h = homeCoords();
    targetX = h.x;
    targetY = h.y;
    root.classList.add('smooth-dock');
    curX = h.x;
    curY = h.y;
    applyPosition();
    setTimeout(() => root.classList.remove('smooth-dock'), 500);
  }

  // Universal Polite Form-Field, Canvas & Stripe Back-Off (TrueSpark 650ms tab debounce)
  let isFormBackedOff = false;
  let formBackOffTimer = null;

  function isExternalInteractiveWorkField(el) {
    if (!el || !(el instanceof Element)) return false;
    if (el.closest('#is-moringa-companion')) return false;
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') return true;
    if (el.getAttribute('contenteditable') === 'true') return true;
    if (el.closest('.StripeElement') || (tag === 'IFRAME' && /stripe/i.test(el.getAttribute('name') || ''))) return true;
    return false;
  }

  // Unified findClearCornerAwayFrom(activeEl) Engine (Part 2.8 Section 5.4: br -> bl -> ur -> ul -> mr, 36px buffer)
  const SPATIAL_FORM_SEL = 'input:not([type="hidden"]), textarea, select, form button, [data-form-zone="true"]';
  let spatialDockTimer = null;

  function findClearCornerAwayFrom(activeEl) {
    const h = homeCoords();
    const mob = isMobile();
    const bw = mob ? 112 : 184;
    const bh = mob ? 136 : 196;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = window.innerHeight;
    const candidates = [
      { x: h.x, y: h.y },                                               // br (home)
      { x: mob ? 10 : 24, y: h.y },                                     // bl
      { x: h.x, y: mob ? 92 : 104 },                                    // ur
      { x: mob ? 10 : 24, y: mob ? 92 : 104 },                          // ul
      { x: h.x, y: Math.max(92, Math.round((vh - bh) * 0.45)) },        // mr
    ];

    const rects = [];
    if (activeEl && activeEl instanceof Element && !activeEl.closest('#is-moringa-companion')) {
      const formWrap = activeEl.closest('form, [data-form-zone="true"]') || activeEl;
      const ar = formWrap.getBoundingClientRect();
      if (ar.width >= 4 && ar.height >= 4) {
        rects.push({ left: ar.left - 36, right: ar.right + 36, top: ar.top - 36, bottom: ar.bottom + 36 });
      }
      const er = activeEl.getBoundingClientRect();
      if (er.width >= 4 && er.height >= 4) {
        rects.push({ left: er.left - 36, right: er.right + 36, top: er.top - 36, bottom: er.bottom + 36 });
      }
    }

    const nodes = document.querySelectorAll(SPATIAL_FORM_SEL);
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.closest('#is-moringa-companion')) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      rects.push({ left: r.left - 14, right: r.right + 14, top: r.top - 14, bottom: r.bottom + 14 });
    }

    if (rects.length === 0) return candidates[0];

    const overlapsAny = (cx, cy) => {
      const ax1 = cx;
      const ay1 = cy;
      const ax2 = cx + bw;
      const ay2 = cy + bh;
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        if (ax1 < r.right && ax2 > r.left && ay1 < r.bottom && ay2 > r.top) return true;
      }
      return false;
    };

    return candidates.find((c) => !overlapsAny(c.x, c.y)) || candidates[2];
  }

  function glideToCorner(corner) {
    if (!corner || Math.hypot(corner.x - curX, corner.y - curY) <= 6) return;
    targetX = corner.x;
    targetY = corner.y;
    curX = corner.x;
    curY = corner.y;
    root.classList.add('smooth-dock');
    applyPosition();
    updateCloudFlip();
    clearTimeout(spatialDockTimer);
    spatialDockTimer = setTimeout(() => root.classList.remove('smooth-dock'), 480);
  }

  function engagePoliteFormBackOff(activeEl) {
    clearTimeout(formBackOffTimer);
    isFormBackedOff = true;
    root.classList.add('mc-form-backoff');
    bubble.classList.add('mc-hidden');
    root.classList.remove('mc-ducking');
    glideToCorner(findClearCornerAwayFrom(activeEl || document.activeElement));
  }

  function schedulePoliteBackOffRelease() {
    clearTimeout(formBackOffTimer);
    formBackOffTimer = setTimeout(() => {
      if (!isExternalInteractiveWorkField(document.activeElement)) {
        isFormBackedOff = false;
        root.classList.remove('mc-form-backoff');
        glideToCorner(findClearCornerAwayFrom(null));
      }
    }, 650);
  }

  document.addEventListener('focusin', (e) => {
    if (isExternalInteractiveWorkField(e.target)) {
      engagePoliteFormBackOff(e.target);
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (isExternalInteractiveWorkField(e.target)) {
      engagePoliteFormBackOff(e.target);
    }
  }, { passive: true });
  document.addEventListener('focusout', (e) => {
    if (isExternalInteractiveWorkField(e.target)) {
      schedulePoliteBackOffRelease();
    }
  });

  // Part 2.8 item 8: 280ms Spatial Form-Awareness Watcher while perched/resting
  function checkSpatialFormPerch() {
    if ((!parked && !isMobile()) || dragging || sleeping || isFormBackedOff) return;
    if (!bubble.classList.contains('mc-hidden')) return;
    glideToCorner(findClearCornerAwayFrom(null));
  }
  setInterval(checkSpatialFormPerch, 280);

  // Full Site-Wide Knowledge & Route Index (Main Site + /play/ Lightbearer Adventures App)
  const SITE_PAGES = {
    play_admin: {
      match: /^\/play\/admin/i,
      label: 'Admin Command Center',
      greeting: 'Welcome to the Lightbearer Admin Dashboard! I’ll stay perched quietly in the corner while you manage users, notes, and app settings.',
    },
    play_login: {
      match: /^\/play\/(login|register)/i,
      label: 'Lightbearer Sign In',
      greeting: 'Welcome back! Sign in with your password or Magic Link — I’ll back off cleanly whenever you focus a form field.',
    },
    play_characters: {
      match: /^\/play\/characters/i,
      label: 'Lightbearer Roster',
      greeting: 'Tap any of the 5 Modern Lightbearers or 6 Ancient Guardians and I’ll morph right alongside you in 3D!',
    },
    play_map: {
      match: /^\/play\/map/i,
      label: 'Live 3D World Map',
      greeting: 'You’re exploring the Live Global Lightbearer Map! I’ll glide to the corner whenever you spin the 3D globe.',
    },
    play_dashboard: {
      match: /^\/play(\/dashboard)?/i,
      label: 'Lightbearer Adventures App',
      greeting: 'Welcome inside Lightbearer Adventures! Complete Moringa recipe quests, level up your cards, or tap any hero below to morph my 3D form!',
    },
    home: {
      match: /^\/($|index\.html)/i,
      label: 'Home & Book',
      greeting: 'Welcome to I.S Moringa! I’m the Sacred Moringa Tree — explore "The Arrival of the Moringa Trees" right here, or tap any Lightbearer below to morph my Power Flow!',
    },
    shop: {
      match: /shop\.html/i,
      label: 'Official Shop Hub',
      greeting: 'Welcome to the I.S Moringa Shop! Official Lightbearer Family Apparel & Merch is LIVE right now at shop.ismoringa.com — plus you can preview our Coming Soon Moringa mixes & stickers below!',
    },
    app: {
      match: /app\.html/i,
      label: 'Lightbearer Web App',
      greeting: new URLSearchParams(window.location.search).get('source') === 'qr'
        ? 'Awesome — you scanned the Lightbearer QR Code! Enter your email & phone below to get the app drop & starter recipes first 🚀'
        : 'Welcome to Lightbearer Adventures! Scan the QR code or join the VIP email & SMS list below, and tap any Level-Up card to preview transformations!',
    },
    login: {
      match: /login\.html/i,
      label: 'Admin & Team Portal',
      greeting: 'Welcome to the Lightbearer Portal! Admins & team members can sign in with password or a 6-digit Magic Link code — I’ll perch quietly while you type.',
    },
    contact: {
      match: /contact\.html/i,
      label: 'Contact & Waitlist',
      greeting: (() => {
        const prod = new URLSearchParams(window.location.search).get('product');
        return prod
          ? `Joining the waitlist for ${prod}? Fill out the quick form and we’ll alert you first when it drops!`
          : 'Have a question about the book, Moringa products, or the Web App? Send us a note right here!';
      })(),
    },
    terms: {
      match: /terms\.html/i,
      label: 'Terms & Conditions',
      greeting: 'Reviewing our Terms & Conditions — tap my 💡 bulb anytime to jump back to the Book, Shop, or Web App!',
    },
    privacy: {
      match: /privacy\.html/i,
      label: 'Privacy Policy',
      greeting: 'Your privacy matters — we only use your email & SMS for the Lightbearer updates you request, and you can opt out anytime.',
    },
  };

  function getCurrentPageInfo() {
    const p = window.location.pathname || '/';
    for (const key of Object.keys(SITE_PAGES)) {
      if (SITE_PAGES[key].match.test(p)) return { key, ...SITE_PAGES[key] };
    }
    return { key: 'home', ...SITE_PAGES.home };
  }

  // Shared Living Book Library & Full-Site Navigation Q&A (for typed Q&A + 🎙️ Voice Ask)
  function answerReaderQuestion(raw) {
    const q = String(raw || '').trim().toLowerCase();
    if (!q) return;
    if (/(go to|open|take me|show|buy).*(merch|apparel|shirt|hoodie|clothing|gear)/.test(q)) {
      speakThought('Opening our LIVE Official Apparel & Merch store at shop.ismoringa.com right now! 👕✨', { durationMs: 3500 });
      setTimeout(() => { window.open('/go/merch?utm_source=3d_companion&utm_medium=qa', '_blank', 'noopener,noreferrer'); }, 700);
      return;
    }
    if (/(go to|open|take me|show).*(shop|store|product|mix|sticker)/.test(q)) {
      speakThought('Taking you to the I.S Moringa Shop Hub (Live Apparel & Merch + Coming Soon Moringa Mixes)! 🌿', { durationMs: 3000 });
      setTimeout(() => { window.location.href = '/shop.html'; }, 850);
      return;
    }
    if (/(go to|open|take me|show).*(app|qr|waitlist|early access)/.test(q)) {
      speakThought('Flying you over to Lightbearer Adventures App Early Access! 🚀', { durationMs: 3000 });
      setTimeout(() => { window.location.href = '/app.html#early-access'; }, 850);
      return;
    }
    if (/(go to|open|take me|show).*(login|sign in|portal|admin)/.test(q)) {
      speakThought('Opening the Lightbearer Sign-In Portal now! 🔐', { durationMs: 3000 });
      setTimeout(() => { window.location.href = '/login.html'; }, 850);
      return;
    }
    if (/(go to|open|take me|show).*(contact|support|email|message)/.test(q)) {
      speakThought('Taking you to our Contact page! ✉️', { durationMs: 3000 });
      setTimeout(() => { window.location.href = '/contact.html'; }, 850);
      return;
    }
    if (/lumo|smoothie/.test(q)) {
      selectCharacter('lumo', false);
      speakThought('☀️ Level 1 Lumo — Moringa Smoothie Recipe: Blend 1 cup frozen berries, 1 banana, 1 cup spinach, 1 tbsp honey & 1 tsp Moringa powder (+ milk or yogurt)!', { durationMs: 11000 });
    } else if (/zyntra|bite|energy/.test(q)) {
      selectCharacter('zyntra', false);
      speakThought('⚡ Level 2 Zyntra — Moringa Energy Bites: 1 cup rolled oats, 1/2 cup peanut butter, 1/3 cup honey, 1/4 cup Moringa powder & 1/2 tsp vanilla — pulse, roll & chill 30 min!', { durationMs: 11000 });
    } else if (/choko|choco|cocoa|shake/.test(q)) {
      selectCharacter('choko', false);
      speakThought('🍫 Level 3 Choko — Moringa Chocolate Milk: Stir 1 cup milk, 1 tbsp cocoa powder, 1 tbsp honey & 1 tsp Moringa powder until smooth!', { durationMs: 11000 });
    } else if (/froska|frosta|pop|ice|popsicle/.test(q)) {
      selectCharacter('froska', false);
      speakThought('❄️ Level 4 Froska — Moringa Popsicles: Blend 1 cup plain Greek yogurt, 1/2 cup frozen berries, 1 tbsp honey & 1 tsp Moringa powder — freeze 4+ hours!', { durationMs: 11000 });
    } else if (/lumina|pancake/.test(q)) {
      selectCharacter('lumina', false);
      speakThought('🌟 Level 5 Lumina — Moringa Pancakes: 1 cup flour, 1 tbsp sugar, 1 tsp baking powder, 1/4 tsp salt + 1 egg, 1 cup milk, 1/4 cup Moringa powder & 2 tbsp melted butter!', { durationMs: 11000 });
    } else if (/blaze|frost|shock|aqua|terra|gale|six|original|element|darkness|battle/.test(q)) {
      speakThought('🔥 In the book, the Moringa Trees created 6 original elemental Lightbearers—Blaze (Fire), Frost (Ice), Shock (Lightning), Aqua (Water), Terra (Earth) & Gale (Wind)—to protect Earth from darkness!', { durationMs: 11000 });
    } else if (/quote|wisdom|great tree|say/.test(q)) {
      const quotes = [
        '"From stars they journeyed, bringing life and light to our world." — The Great Tree',
        '"To grow in understanding is to unlock the wisdom of the universe." — The Great Tree',
        '"Heroes arise not from might alone, but from the seeds of kindness and courage planted within their hearts." — The Great Tree',
        '"For what is planted must someday bloom again." — The Great Tree',
      ];
      speakThought(quotes[Math.floor(Math.random() * quotes.length)], { durationMs: 10000 });
    } else if (/author|wrote|christopher|jody|pope|vivace|creator|seed sower|publisher/.test(q)) {
      speakThought('🌱 "The Arrival of the Moringa Trees" was created by Christopher Vivace (storyteller & creative technologist) and Jody Pope (master gardener & herbalist)—the Creators & Seed Sowers (I.S Verse Publishing)!', { durationMs: 11000 });
    } else if (/tree|sacred|story|space|star|origin|begin/.test(q)) {
      selectCharacter('tree', false);
      speakThought('🌳 Born from seeds of starlight in deep space, the Moringa Trees journeyed past nebulae to Earth, sharing wisdom with Earth’s creatures and awakening the Lightbearers!', { durationMs: 10500 });
    } else if (/merch|apparel|shirt|hoodie|clothing|gear/.test(q)) {
      speakThought('👕 Official Lightbearer Family Apparel & Merch is LIVE NOW at shop.ismoringa.com! Say "open merch" to visit the store right away ✨', { durationMs: 9500 });
    } else if (/shop|mix|oil|seed|sticker|product/.test(q)) {
      speakThought('🛍️ Official Family Apparel & Merch is LIVE NOW at shop.ismoringa.com — and our 7 organic Moringa mixes/seeds/oil + 5 Lightbearer collector stickers are Coming Soon! Say "open merch" or "open shop" 🌿', { durationMs: 9500 });
    } else if (/book|amazon|buy|chapter|bright star/.test(q)) {
      speakThought('📖 "The Arrival of the Moringa Trees" by Christopher Vivace & Jody Pope is a 124-page illustrated cosmic adventure + 5 interactive Moringa recipes—tap below to grab it on Amazon!', { durationMs: 10000 });
    } else if (/moringa|benefit|health|leaf|nutrition|recipe|points|level/.test(q)) {
      speakThought('⚡ Climb all 5 Lightbearer Levels: L1 Lumo (Smoothie) → L2 Zyntra (Energy Bites) → L3 Choko (Chocolate Milk) → L4 Froska (Popsicles) → L5 Lumina (Pancakes)! Ask for any recipe by name!', { durationMs: 10500 });
    } else if (/app|qr|waitlist|early|sms|download/.test(q)) {
      speakThought('The Lightbearer Adventures Web App is coming soon! Visit our App page to scan the QR code and join the VIP email & SMS early access list. 🚀', { durationMs: 9500 });
    } else if (/3d|powered|widget|my site|my book/.test(q)) {
      speakThought('Want a 3D Living Guide like me on YOUR book or business website? Tap the ⚡ Powered by Local Pro L.I. pill right below me to test it live in 15 seconds!', { durationMs: 9500 });
    } else {
      // Live DOM Content-Aware + Pasted-Text Scan with Golden-Emerald Laser!
      const domHit = findBestLiveDomMatch(raw);
      if (domHit) {
        domHit.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => fireMoringaLaser(domHit.el, 3200), 380);
        const label = domHit.heading || 'this section';
        speakThought(`⚡ Found it right here under "${label}"! ${domHit.text.slice(0, 145)}…`, { durationMs: 10000 });
      } else if (raw.length >= 28) {
        const cleanSnippet = raw.replace(/\s+/g, ' ').trim().slice(0, 95);
        speakThought(`🧠 I read what you pasted ("${cleanSnippet}…")! That connects right to our Moringa Lightbearer journey—tap ⚡ above for a guided laser tour, or ask for any of our 5 book recipes!`, { durationMs: 10000 });
      } else {
        speakThought(`Great question, Bright Star! Ask me for a Great Tree quote, paste any text, tap ⚡ for a 3D Laser Tour, or tap ⬇️ to scroll with me ✨`, { durationMs: 9500 });
      }
    }
  }

  // Live Scroll-Section Awareness (IntersectionObserver, 14s cooldown, once per section — 1-for-1 TrueSpark)
  let lastAutoWhisperAt = 0;
  const seenSections = new Set();
  function wireDynamicPageAwareness() {
    const sectionGuides = [
      { sel: '#benefits', id: 'benefits', msg: 'These 3 pillars—Boost Energy, Nourish Light Bodies & Unlock Transformations—are what every chapter of the book brings to life! 🌱' },
      { sel: '.transformations', id: 'transformations', msg: 'Eat. Transform. Shine! Tap any of the 5 Lightbearer pills above to morph me into Lumo, Zyntra, Choko, Froska, or Lumina!' },
      { sel: '#level-ups', id: 'level-ups', msg: 'Tap any Level-Up Card on the page to enlarge it! In the Web App, every Moringa recipe earns Energy Points toward Level 5 ⚡' },
      { sel: '#early-access', id: 'early-access', msg: 'Point your phone at the QR code or drop your email & mobile number here to get the Lightbearer App link before anyone else! 🚀' },
      { sel: '.parallax-strip', id: 'shop-strip', msg: 'Use the All / Mixes / Stickers buttons to filter—every product is infused with Omni Vibrational Codex Intention Light Codes ✨' },
      { sel: '.mission', id: 'mission', msg: 'Our mission at I.S Moringa: helping every child & family awaken the power of light within through real nutrition & heroic stories 💛' },
    ];
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (isMobile() || isFormBackedOff) return;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.getAttribute('data-mc-sec');
          if (!id || seenSections.has(id)) continue;
          if (Date.now() - lastAutoWhisperAt < 14000) continue;
          const guide = sectionGuides.find((g) => g.id === id);
          if (guide && !sleeping) {
            seenSections.add(id);
            lastAutoWhisperAt = Date.now();
            speakThought(guide.msg, { durationMs: 8500 });
          }
        }
      }, { threshold: 0.45 });
      sectionGuides.forEach((g) => {
        const el = document.querySelector(g.sel);
        if (el) {
          el.setAttribute('data-mc-sec', g.id);
          obs.observe(el);
        }
      });
    }

    // Live Hover Dwell Awareness (~340ms dwell) — Interactive Object & Book Laser React-Back!
    const BOOK_RANDOM_SNIPPETS = [
      '📖 The book just sparked back! Page 1: "Long ago, before roads and cities covered the land, there grew a sacred grove of Moringa trees…"',
      '✨ Secret pulled from inside the pages: Level 1 initiates Lumo’s Lightbearer Smoothie — 1 tsp Moringa powder + banana + mango for pure Vital Spark!',
      '🌿 Book Lore Unlocked: Co-authors Christopher Vivace & Jody Pope wove 6 original elemental Lightbearers into the story — Blaze, Frost, Shock, Aqua, Terra & Gale!',
      '⚡ The pages are glowing! Level 2 activates Zyntra’s Moringa Energy Bites — oats, honey, cocoa & sacred leaf power for instant focus!',
      '🍫 Pulling a tasty page from the book: Level 3 is Choko’s Moringa Chocolate Milk — rich cocoa fused with ancient emerald vitality!',
      '❄️ Chilly book secret: Level 4 unlocks Froska’s Cooling Moringa Popsicles — triggering Vital Pulse Initiation on hot adventure days!',
      '🌟 Morning page flash! Level 5 reveals Lumina’s Moringa Pancakes — golden sunrise fuel for Star Light Initiation!',
      '🌳 The Great Tree remembers this chapter: "Every child holds a spark of light inside—when you nourish your body, the light awakens!"',
      '📖 Fun Fact from the back cover: Dedicated by Creators & Seed Sowers Christopher Vivace & Jody Pope to inspire young Lightbearers everywhere!',
      '✨ Hover again for another random page pull—or tap the Book Cover to grab your copy on Amazon right now!'
    ];
    let lastBookIdx = -1;
    function pickRandomBookFact() {
      let idx = Math.floor(Math.random() * BOOK_RANDOM_SNIPPETS.length);
      if (idx === lastBookIdx) idx = (idx + 1) % BOOK_RANDOM_SNIPPETS.length;
      lastBookIdx = idx;
      return BOOK_RANDOM_SNIPPETS[idx];
    }

    function spawnObjectSparks(targetEl, isBook) {
      if (!collisionFlowEnabled || isLiteDevice || !targetEl) return;
      const r = targetEl.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + Math.min(r.height * 0.45, 110);
      const icons = isBook ? ['📖', '✨', '🌿', '⚡', '🌟'] : ['✨', '🌿', '⚡'];
      icons.forEach((ic, i) => {
        const sp = document.createElement('span');
        sp.className = 'mc-spark-burst';
        sp.textContent = ic;
        const angle = (-Math.PI * 0.85) + (i / Math.max(1, icons.length - 1)) * (Math.PI * 0.7);
        const d1 = 22 + Math.random() * 18;
        const d2 = 64 + Math.random() * 36;
        sp.style.left = `${cx.toFixed(0)}px`;
        sp.style.top = `${cy.toFixed(0)}px`;
        sp.style.setProperty('--sx1', `${(Math.cos(angle) * d1).toFixed(0)}px`);
        sp.style.setProperty('--sy1', `${(Math.sin(angle) * d1).toFixed(0)}px`);
        sp.style.setProperty('--sx2', `${(Math.cos(angle) * d2).toFixed(0)}px`);
        sp.style.setProperty('--sy2', `${(Math.sin(angle) * d2 - 24).toFixed(0)}px`);
        document.body.appendChild(sp);
        setTimeout(() => sp.remove(), 1200);
      });
    }

    let lastReactEl = null;
    let lastHoveredNode = null;
    let reactClearTimer = null;
    function triggerObjectReactBack(el, isBook, orbIcon) {
      if (!lasersEnabled && !collisionFlowEnabled) return;
      if (lastReactEl) {
        lastReactEl.classList.remove('mc-book-react', 'mc-obj-react');
      }
      if (reactClearTimer) clearTimeout(reactClearTimer);
      lastReactEl = el;
      el.classList.add(isBook ? 'mc-book-react' : 'mc-obj-react');
      spawnObjectSparks(el, isBook);
      fireMoringaLaser(el, 2200, orbIcon || (isBook ? '📖' : '⚡'));
      reactClearTimer = setTimeout(() => {
        el.classList.remove('mc-book-react', 'mc-obj-react');
        if (lastReactEl === el) lastReactEl = null;
      }, 2200);
    }

    function pickInteractiveIcon(target, low, isBook) {
      if (isBook) return '📖';
      if (low.includes('home') || target.matches('.site-logo')) return '🏠';
      if (low.includes('shop')) return '🛍️';
      if (low.includes('app') || low.includes('qr')) return '📱';
      if (low.includes('contact')) return '💌';
      if (low.includes('login') || low.includes('sign in')) return '🔐';
      if (low.includes('terms') || low.includes('privacy')) return '📜';
      if (low.includes('lumo') || low.includes('smoothie')) return '☀️';
      if (low.includes('zyntra') || low.includes('bite')) return '⚡';
      if (low.includes('choko') || low.includes('chocolate')) return '🍫';
      if (low.includes('froska') || low.includes('popsicle')) return '❄️';
      if (low.includes('lumina') || low.includes('pancake')) return '🌟';
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return '✍️';
      return '🌿';
    }

    let laserHoverTimer = null;
    let dwellTimer = null;
    const INTERACTIVE_SEL = 'header a, nav a, .nav-link, .site-logo, .hero-image-link, .hero-image, .hero-title-box, .buy-buttons a, .product-card, .card-up, .trans-card, .benefit-card, .mission, .overlay-box, .early-access-wrapper, .qr-box, .filter-btn, button, a, input, textarea, select, footer a';

    document.addEventListener('pointerover', (e) => {
      if (sleeping || isMobile()) return;
      if (e.target?.closest?.('#is-moringa-companion')) return;
      const target = e.target?.closest?.(INTERACTIVE_SEL);
      if (!target) return;

      const imgAlt = (target.querySelector('img')?.alt || target.getAttribute('alt') || '').toLowerCase();
      const txt = ((target.textContent || '') + ' ' + (target.getAttribute('title') || '') + ' ' + (target.getAttribute('placeholder') || '') + ' ' + imgAlt).replace(/\s+/g, ' ').trim();
      const low = txt.toLowerCase();
      const isBook = target.matches('.hero-image-link, .hero-image, .hero-title-box') ||
        low.includes('arrival of the moringa') || low.includes('book cover') || low.includes('amazon') || low.includes('google play');
      const orbIcon = pickInteractiveIcon(target, low, isBook);

      // 1. Instant Laser + Object React-Back (~110ms) on EVERY interactive element (menu nav, buttons, book, cards, forms!)
      clearTimeout(laserHoverTimer);
      laserHoverTimer = setTimeout(() => {
        triggerObjectReactBack(target, isBook, orbIcon);
      }, 110);

      // 2. Smart Thought Cloud Whisper (~320ms dwell with anti-spam cadence) — STILL pops up even when lasers are OFF!
      clearTimeout(dwellTimer);
      dwellTimer = setTimeout(() => {
        if (!hoverInfoEnabled || isFormBackedOff) return;
        const now = Date.now();
        const cooldown = target === lastHoveredNode ? 5500 : 2600;
        if (now - lastAutoWhisperAt < cooldown) return;
        lastAutoWhisperAt = now;
        lastHoveredNode = target;

        if (isBook) {
          speakThought(pickRandomBookFact(), { label: '📖 Live Book Scan', durationMs: 8000 });
        } else if (target.matches('header a, nav a, .nav-link, .site-logo')) {
          if (low.includes('shop')) {
            speakThought('🛍️ Heading to the Shop? Official Family Apparel & Merch is LIVE NOW at shop.ismoringa.com — plus preview Coming Soon Moringa mixes & stickers!', { label: '🛍️ Nav • Shop', durationMs: 6500 });
          } else if (low.includes('app')) {
            speakThought('📱 Ready for the Lightbearer Web App? Scan the QR code or reserve your VIP Early Access spot!', { label: '📱 Nav • App', durationMs: 6500 });
          } else if (low.includes('contact')) {
            speakThought('💌 Want to reach Christopher Vivace & Jody Pope or join a product waitlist? Tap Contact!', { label: '💌 Nav • Contact', durationMs: 6500 });
          } else if (low.includes('login')) {
            speakThought('🔐 Team & Lightbearer Portal — sign in with password or 6-digit Magic Link!', { label: '🔐 Nav • Login', durationMs: 6000 });
          } else if (low.includes('terms') || low.includes('privacy')) {
            speakThought('📜 Reading our Terms & Privacy? Everything is transparent and family-friendly!', { label: '📜 Nav • Legal', durationMs: 5500 });
          } else {
            speakThought('🏠 Home of I.S Moringa & "The Arrival of the Moringa Trees" — tap anytime to return to the Sacred Grove!', { label: '🏠 Nav • Home', durationMs: 5500 });
          }
        } else if (low.includes('smoothie') || low.includes('lumo')) {
          speakThought('☀️ Lumo’s Smoothie reacted! Tap "☀️ Lumo" above to morph into Lumo and unlock Level 1 Vital Spark!', { label: '⚡ Scan • Lumo', durationMs: 7500 });
        } else if (low.includes('bite') || low.includes('zyntra')) {
          speakThought('⚡ Zyntra’s Energy Bites pulsed back! Pure oat-honey-moringa fuel for instant Lightbearer focus.', { label: '⚡ Scan • Zyntra', durationMs: 7500 });
        } else if (low.includes('chocolate') || low.includes('choko')) {
          speakThought('🍫 Choko’s Moringa Chocolate Milk lit up! Rich cocoa meets sacred emerald leaf power.', { label: '⚡ Scan • Choko', durationMs: 7500 });
        } else if (low.includes('popsicle') || low.includes('froska')) {
          speakThought('❄️ Froska’s Popsicle shimmered back! Cool Vital Pulse Initiation straight from Chapter 4.', { label: '⚡ Scan • Froska', durationMs: 7500 });
        } else if (low.includes('pancake') || low.includes('lumina')) {
          speakThought('🌟 Lumina’s Pancakes sparked! Golden Star Light Initiation for morning heroes.', { label: '⚡ Scan • Lumina', durationMs: 7500 });
        } else if (low.includes('seed') || low.includes('oil')) {
          speakThought('🌿 Pure Moringa Seeds & Oil scanned! Tap Coming Soon to reserve first harvest access.', { label: '⚡ Scan • Harvest', durationMs: 7500 });
        } else if (txt.length > 3) {
          const heading = target.querySelector('h1,h2,h3,h4')?.textContent?.trim();
          const snippet = txt.slice(0, 120);
          const prefix = lasersEnabled ? '⚡ Laser locked on' : '✨';
          const label = lasersEnabled ? '⚡ Live Page Scan' : '✨ Live Guide';
          speakThought(`${prefix} "${heading || snippet.slice(0, 32)}" — ${snippet}${txt.length > 120 ? '…' : ''}`, { label, durationMs: 6800 });
        }
      }, 320);
    }, { passive: true });
    document.addEventListener('pointerout', () => { clearTimeout(dwellTimer); clearTimeout(laserHoverTimer); }, { passive: true });
  }
  wireDynamicPageAwareness();

  const qaForm = document.getElementById('mc-qa-form');
  const qaInput = document.getElementById('mc-qa-input');
  if (qaForm && qaInput) {
    qaInput.addEventListener('paste', () => {
      setTimeout(() => {
        const pasted = qaInput.value.trim();
        if (pasted.length >= 16) {
          qaInput.value = '';
          answerReaderQuestion(pasted);
        }
      }, 60);
    });
    qaForm.addEventListener('submit', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const val = qaInput.value.trim();
      if (!val) return;
      qaInput.value = '';
      answerReaderQuestion(val);
    });
  }

  // Mobile Finger-Following Flight (touchstart / touchmove with smart thumb offset)
  if (isMobile() && !isLiteDevice) {
    orbBtn.addEventListener('touchmove', (e) => {
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      curX = targetX = Math.max(8, Math.min(window.innerWidth - 72, touch.clientX - 36));
      curY = targetY = Math.max(64, Math.min(window.innerHeight - 96, touch.clientY - 64));
      applyPosition();
      updateCloudFlip();
    }, { passive: true });
  }

  let lastTrailAt = 0;
  function emitTrailDot() {
    const now = performance.now();
    if (now - lastTrailAt < 90) return;
    lastTrailAt = now;
    const dot = document.createElement('span');
    dot.className = 'mc-flight-trail';
    dot.style.left = `${(curX + 40).toFixed(0)}px`;
    dot.style.top = `${(curY + 46).toFixed(0)}px`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 680);
  }

  // 4-Shake "Shoo-Away" Perch Lock (4 rapid horizontal reversals |dx| > 22px within 900ms)
  let shakeLastX = 0;
  let shakeLastDir = 0;
  let shakeCount = 0;
  let shakeWindowStart = 0;
  let hasUserMovedMouse = false;

  if (!isLiteDevice && !isMobile()) {
    window.addEventListener('pointermove', (e) => {
      hasUserMovedMouse = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      // Track 4-shake shoo-away gesture
      const moveDx = e.clientX - shakeLastX;
      if (Math.abs(moveDx) > 22) {
        const dir = moveDx > 0 ? 1 : -1;
        const now = Date.now();
        if (now - shakeWindowStart > 900) {
          shakeWindowStart = now;
          shakeCount = 0;
          shakeLastDir = dir;
        } else if (shakeLastDir && dir !== shakeLastDir) {
          shakeCount++;
          shakeLastDir = dir;
          if (shakeCount >= 4 && !parked && !sleeping) {
            parked = true;
            shakeCount = 0;
            bubble.classList.add('mc-hidden');
            returnHomePerch();
          }
        }
        shakeLastX = e.clientX;
      }

      if (dragging) {
        curX = targetX = Math.max(12, Math.min(window.innerWidth - 96, e.clientX - dragOffsetX));
        curY = targetY = Math.max(64, Math.min(window.innerHeight - 108, e.clientY - dragOffsetY));
        applyPosition();
        updateCloudFlip();
        return;
      }
      // Keep Thought Cloud & Dock Bar 100% rock-steady while open, hovered, or form-backed-off!
      const cloudOpen = !bubble.classList.contains('mc-hidden');
      if (parked || sleeping || isHovering || cloudOpen || isFormBackedOff) return;
      const dx = e.clientX - (curX + 96);
      const dy = e.clientY - (curY + 108);
      const dist = Math.hypot(dx, dy);
      // TrueSpark 210px Approach Freeze Deadzone so approaching to click is effortless!
      if (dist < 210) return;
      const offsetX = e.clientX > window.innerWidth * 0.68 ? -155 : 150;
      const desiredY = e.clientY < 145 ? Math.max(155, e.clientY + 75) : (e.clientY - 64);
      targetX = Math.max(16, Math.min(window.innerWidth - 224, e.clientX + offsetX));
      targetY = Math.max(155, Math.min(window.innerHeight - 238, desiredY));
    }, { passive: true });

    function tickFlight() {
      if (!dragging && !sleeping) {
        const dx = targetX - curX;
        const dy = targetY - curY;
        if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
          curX += dx * 0.085;
          curY += dy * 0.085;
          if (!laserOverlay) {
            const bankZ = Math.max(-7, Math.min(7, dx * 0.06));
            modelWrap.style.transform = `rotateZ(${bankZ.toFixed(1)}deg)`;
            if (activeMv) {
              const yaw = Math.max(-28, Math.min(28, dx * 0.18));
              activeMv.setAttribute('camera-orbit', `${yaw.toFixed(1)}deg 84deg 108%`);
            }
          }
          if (Math.hypot(dx, dy) > 45) emitTrailDot();
          applyPosition();
          updateCloudFlip();
        } else if (!laserOverlay) {
          modelWrap.style.transform = '';
          if (activeMv) activeMv.setAttribute('camera-orbit', '0deg 84deg 108%');
        }
        // Opt-in desktop-only edge scroll (Part 2.8 item 6: OFF by default for 100% manual scroll control; opt-in via ?edgescroll=1 or localStorage.is_li_edge_scroll_enabled)
        if (edgeAutoScrollEnabled && !isMobile() && hasUserMovedMouse && !parked && !isHovering && !isFormBackedOff && !laserOverlay && bubble.classList.contains('mc-hidden')) {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          if (pointerY > window.innerHeight - 76 && window.scrollY < maxScroll) {
            const speed = Math.min(12, Math.max(4, Math.round((pointerY - (window.innerHeight - 76)) * 0.16)));
            window.scrollBy({ top: speed, behavior: 'auto' });
          } else if (pointerY < 76 && window.scrollY > 0) {
            const speed = Math.min(12, Math.max(4, Math.round((76 - pointerY) * 0.16)));
            window.scrollBy({ top: -speed, behavior: 'auto' });
          }
        }
      }
      requestAnimationFrame(tickFlight);
    }
    requestAnimationFrame(tickFlight);
  }

  window.addEventListener('resize', () => {
    const h = homeCoords();
    if (parked || isMobile()) {
      curX = targetX = h.x;
      curY = targetY = h.y;
      applyPosition();
    }
  });

  // Hover stillness + gentle zoom across 3D Being, Thought Cloud, and Dock Bar
  let cloudHovering = false;
  orbBtn.addEventListener('pointerenter', () => {
    isHovering = true;
    orbBtn.style.transform = 'scale(1.08)';
  });
  orbBtn.addEventListener('pointerleave', () => {
    if (!cloudHovering) isHovering = false;
    orbBtn.style.transform = '';
  });
  const dockBar = root.querySelector('.mc-dock-bar');
  [bubble, dockBar].forEach((el) => {
    if (!el) return;
    el.addEventListener('pointerenter', () => {
      cloudHovering = true;
      isHovering = true;
      if (bubbleTimer) { clearTimeout(bubbleTimer); bubbleTimer = null; }
    });
    el.addEventListener('pointerleave', () => {
      cloudHovering = false;
      isHovering = false;
      if (!bubble.classList.contains('mc-hidden') && document.activeElement !== qaInput) {
        if (bubbleTimer) clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(() => {
          if (!cloudHovering && document.activeElement !== qaInput) {
            bubble.classList.add('mc-hidden');
          }
        }, 4200);
      }
    });
  });

  // Drag to park (ONLY parks if actually dragged > 12px — normal clicks NEVER freeze flight!)
  let dragStartX = 0;
  let dragStartY = 0;
  let dragMoved = false;
  orbBtn.addEventListener('pointerdown', (e) => {
    if (isMobile()) return;
    dragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragOffsetX = e.clientX - curX;
    dragOffsetY = e.clientY - curY;
  });
  window.addEventListener('pointermove', (e) => {
    if (dragging && Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 12) {
      dragMoved = true;
    }
  }, { passive: true });
  window.addEventListener('pointerup', () => {
    if (dragging) {
      dragging = false;
      if (dragMoved) {
        parked = true;
        btnPark.title = 'Parked — click 📌 or double-click companion to resume flight';
      }
    }
  });
  orbBtn.addEventListener('dblclick', () => {
    parked = false;
    triggerTwirl();
    speakThought('Free-flight resumed! Glide your cursor around and I’ll fly right beside you ✨', { forceWake: true });
  });

  // Tap companion to 1-tap toggle Thought Cloud open/close (Part 2.8 item 7)
  let tipIndex = 0;
  orbBtn.addEventListener('click', () => {
    if (sleeping) {
      sleeping = false;
      try { localStorage.setItem(STORAGE_SLEEP, '0'); } catch {}
      orbBtn.style.opacity = '1';
    }
    if (!bubble.classList.contains('mc-hidden')) {
      bubble.classList.add('mc-hidden');
      root.classList.remove('mc-ducking');
      if (bubbleTimer) clearTimeout(bubbleTimer);
      return;
    }
    triggerTwirl();
    const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
    const msg = ch.tips[tipIndex % ch.tips.length];
    tipIndex++;
    speakThought(msg, { forceWake: true });
  });

  // Click/tap anywhere outside the 3D Being & Thought Cloud immediately dismisses the cloud (Part 2.8 item 7)
  document.addEventListener('pointerdown', (e) => {
    if (bubble.classList.contains('mc-hidden')) return;
    if (e.target && root.contains(e.target)) return;
    bubble.classList.add('mc-hidden');
    root.classList.remove('mc-ducking');
    if (bubbleTimer) clearTimeout(bubbleTimer);
  }, true);

  // Micro-controls
  btnClose.addEventListener('click', (e) => { e.stopPropagation(); bubble.classList.add('mc-hidden'); });
  btnSound.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEnabled = !soundEnabled;
    try { localStorage.setItem(STORAGE_SOUND, soundEnabled ? '1' : '0'); } catch {}
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundEnabled) speakSparkish('Hello!', CHARACTERS[activeCharId]?.isFemale);
  });
  btnPark.addEventListener('click', (e) => {
    e.stopPropagation();
    parked = !parked;
    if (parked) {
      returnHomePerch();
      speakThought('Pinned safely at my home perch! Tap 📌 again anytime for free-flight.', { durationMs: 5000 });
    } else {
      speakThought('Unpinned! Move your cursor and let’s explore I.S Moringa together ✨', { durationMs: 5000 });
    }
  });
  // Zero-Dead-End ✨ Wake Guide Restore Pill (TrueSpark Part 2.7)
  const wakePill = document.createElement('button');
  wakePill.type = 'button';
  wakePill.className = 'mc-wake-pill';
  wakePill.textContent = '✨ Wake Guide';
  wakePill.addEventListener('click', (e) => {
    e.stopPropagation();
    sleeping = false;
    parked = false;
    root.classList.remove('mc-minimized');
    try { localStorage.setItem(STORAGE_SLEEP, '0'); } catch {}
    orbBtn.style.opacity = '1';
    triggerTwirl();
    const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
    speakThought(`I’m back! ${ch.greeting}`, { forceWake: true });
  });
  root.appendChild(wakePill);

  // Alive 9.5s Bipedal Gesture Cadence (TrueSpark Part 2.4 — never frozen like a static statue!)
  let aliveGestureIdx = 0;
  const aliveGestures = ['Talk_Whisper', 'Celebrate_Twirl', 'Talk_Whisper'];
  setInterval(() => {
    if (sleeping || isFormBackedOff || dragging) return;
    if (!bubble.classList.contains('mc-hidden')) return;
    const clip = aliveGestures[aliveGestureIdx % aliveGestures.length];
    aliveGestureIdx++;
    setModelAnimation(clip);
    setTimeout(() => {
      if (bubble.classList.contains('mc-hidden')) setModelAnimation('Idle_Breathe');
    }, 2200);
  }, 9500);

  btnSleep.addEventListener('click', (e) => {
    e.stopPropagation();
    sleeping = true;
    parked = true;
    root.classList.add('mc-minimized');
    try { localStorage.setItem(STORAGE_SLEEP, '1'); } catch {}
    bubble.classList.add('mc-hidden');
    orbBtn.style.opacity = '0.55';
    returnHomePerch();
  });
  btnInteract.addEventListener('click', (e) => {
    e.stopPropagation();
    parked = false;
    triggerTwirl();
    speakThought('Move your cursor across the screen or tap any Lightbearer pill above to morph my Power Flow! Try the 🎙️ mic to ask me a question aloud.', { durationMs: 9000 });
  });
  btnIdeaBulb.addEventListener('click', (e) => {
    e.stopPropagation();
    bubble.classList.add('mc-hidden');
    if (activeCtaAction) {
      activeCtaAction();
      return;
    }
    const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
    document.getElementById('mc-idea-title').textContent = `${ch.name} — ${ch.powerItem}`;
    document.getElementById('mc-idea-bullets').innerHTML = ch.tips
      .map((t) => `<p><span style="color:#f6c945;font-weight:800;">✦</span> ${t}</p>`)
      .join('');
    ideaModal.classList.add('open');
  });

  // Live 🎙️ Voice Ask (SpeechRecognition)
  btnVoice.addEventListener('click', (e) => {
    e.stopPropagation();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      speakThought('Voice mic is supported in Chrome/Edge/Safari. Tap any Lightbearer pill above to explore!', { durationMs: 6500 });
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    btnVoice.classList.add('mic-live');
    speakThought('🎙️ Listening… ask me about the Book, the App, Shop, Lumo, Zyntra, Choko, Froska, or Lumina!', { durationMs: 8000 });
    rec.onresult = (ev) => {
      const q = ev.results[0]?.[0]?.transcript || '';
      answerReaderQuestion(q);
    };
    rec.onend = () => btnVoice.classList.remove('mic-live');
    rec.onerror = () => btnVoice.classList.remove('mic-live');
    rec.start();
  });

  // Polite "Duck & Readjust" while typing inside the Thought Cloud Q&A input (Part 2.8)
  if (qaInput) {
    qaInput.addEventListener('focus', () => root.classList.add('mc-ducking'));
    qaInput.addEventListener('blur', () => root.classList.remove('mc-ducking'));
  }
  bubble.addEventListener('focusin', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
      root.classList.add('mc-ducking');
    }
  });
  bubble.addEventListener('focusout', () => {
    setTimeout(() => {
      const a = document.activeElement;
      if (!a || !bubble.contains(a) || (a.tagName !== 'INPUT' && a.tagName !== 'TEXTAREA')) {
        root.classList.remove('mc-ducking');
      }
    }, 50);
  });

  // Initialize character & 1-time visitor-detected greeting (Desktop 1.4s Arrival Breath; Mobile stays Calm Concierge until tapped!)
  selectCharacter(activeCharId, false);
  if (sleeping) {
    orbBtn.style.opacity = '0.55';
    root.classList.add('mc-minimized');
  }

  let tourStarted = false;
  function maybeStartGreeting() {
    if (tourStarted || sleeping || isMobile() || isFormBackedOff) return;
    tourStarted = true;
    const pageInfo = getCurrentPageInfo();
    const ch = CHARACTERS[activeCharId] || CHARACTERS.tree;
    const msg = activeCharId === 'tree' ? pageInfo.greeting : ch.greeting;
    speakThought(msg, { label: `${ch.id === 'tree' ? 'Sacred Tree' : ch.name} • ${pageInfo.label}` });
    try { sessionStorage.setItem(STORAGE_TOUR + '_' + pageInfo.key, '1'); } catch {}
  }

  try {
    const pageKey = getCurrentPageInfo().key;
    if (!isMobile() && !sessionStorage.getItem(STORAGE_TOUR + '_' + pageKey)) {
      setTimeout(maybeStartGreeting, 1400);
    }
  } catch {}

  window.ISMoringaCompanion = {
    selectCharacter,
    speakThought,
    triggerTwirl,
    scrollPageWithLaser,
    startAutoScrollLaserTour,
    fireMoringaLaser,
    findBestLiveDomMatch,
    getSettings: () => ({ lasersEnabled, collisionFlowEnabled, edgeAutoScrollEnabled, hoverInfoEnabled }),
    setSettings: (next) => applyCompanionSettings(next, true),
  };
})();
