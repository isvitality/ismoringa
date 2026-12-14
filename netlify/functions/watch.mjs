// netlify/functions/watch.mjs
// Shareable Playable Video Preview Pages with Open Graph (og:video / og:image / twitter:player)
// Routes: https://ismoringa.com/watch/reel1 | /watch/reel2 | /watch/reel3

import { escapeHtml, sanitizeUtmQuery } from './_security-guardian.mjs';

const REELS = {
  reel1: {
    id: 'reel1',
    title: 'The Great Tree Awakens — I.S. Moringa Collector’s Edition',
    description:
      'What if the world’s most powerful superfood came from the stars and awakened six kid heroes? Watch the trailer, explore 5 real Moringa recipes, and meet 12 live 3D Lightbearers!',
    videoUrl: 'https://ismoringa.com/videos/reels/reel_01_great_tree_awakens.mp4',
    posterUrl: 'https://ismoringa.com/videos/reels/poster_01.jpg',
    primaryCtaLabel: '📖 Get the Collector’s Edition Book',
    primaryCtaUrl: 'https://ismoringa.com/go/book',
    secondaryCtaLabel: '✨ Play Free Lightbearer App',
    secondaryCtaUrl: 'https://ismoringa.com/go/play',
  },
  reel2: {
    id: 'reel2',
    title: 'The 6 Ancient Lightbearers Rise in 3D — I.S. Moringa',
    description:
      'Meet Blaze, Frost, Shock, Aqua, Terra & Gale — the 6 Ancient Lightbearers from Chapters 5–7 of The Arrival of the Moringa Trees, now alive in interactive 3D!',
    videoUrl: 'https://ismoringa.com/videos/reels/reel_02_ancient_lightbearers_rise.mp4',
    posterUrl: 'https://ismoringa.com/videos/reels/poster_02.jpg',
    primaryCtaLabel: '🔥 Summon All 6 Ancient Guardians in 3D',
    primaryCtaUrl: 'https://ismoringa.com/go/characters',
    secondaryCtaLabel: '📖 Get the Collector’s Edition Book',
    secondaryCtaUrl: 'https://ismoringa.com/go/book',
  },
  reel3: {
    id: 'reel3',
    title: 'Eat. Transform. Shine. — 5 Real Moringa Recipe Quests',
    description:
      'Blend Lumo’s Smoothie, roll Zyntra’s Energy Bites, stir Choko’s Chocolate Milk, freeze Froska’s Popsicles & whisk Lumina’s Pancakes to level up your Lightbearer in the free app!',
    videoUrl: 'https://ismoringa.com/videos/reels/reel_03_moringa_recipe_magic.mp4',
    posterUrl: 'https://ismoringa.com/videos/reels/poster_03.jpg',
    primaryCtaLabel: '✨ Start Your Free Recipe Quest',
    primaryCtaUrl: 'https://ismoringa.com/go/play',
    secondaryCtaLabel: '🌍 Launch Live 3D World Map',
    secondaryCtaUrl: 'https://ismoringa.com/go/map',
  },
};

function logWatchVisit(slug, request, context) {
  const supaUrl = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  if (!supaUrl || !serviceKey) return;
  const url = new URL(request.url);
  fetch(`${supaUrl}/rest/v1/qr_scan_events`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      Authorization: `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      slug: `watch-${slug}`,
      destination_url: `https://ismoringa.com/watch/${slug}`,
      referrer: (request.headers.get('referer') || '').slice(0, 300),
      user_agent: (request.headers.get('user-agent') || '').slice(0, 300),
      country: request.headers.get('x-nf-country') || context?.geo?.country?.code || 'unknown',
      query_string: url.search.slice(0, 200),
    }),
  }).catch(() => {});
}

// escapeHtml & sanitizeUtmQuery imported from ./_security-guardian.mjs

export default async (request, context) => {
  const url = new URL(request.url);
  const rawSlug = url.pathname
    .replace(/^\/(\.netlify\/functions\/watch|watch)\/?/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const reel = REELS[rawSlug] || REELS.reel1;

  // Fire-and-forget Supabase social tracking event
  logWatchVisit(reel.id, request, context);

  // Preserve strictly sanitized UTM params on CTA buttons (Seal S13: zero reflected XSS)
  const qs = sanitizeUtmQuery(url.search || '');
  const canonical = `https://ismoringa.com/watch/${reel.id}`;
  const primaryHref = escapeHtml(`${reel.primaryCtaUrl}${qs}`);
  const secondaryHref = escapeHtml(`${reel.secondaryCtaUrl}${qs}`);
  const safeQs = escapeHtml(qs);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(reel.title)}</title>
  <meta name="description" content="${escapeHtml(reel.description)}" />
  <link rel="canonical" href="${canonical}" />

  <!-- Open Graph Video Preview (Facebook, LinkedIn, iMessage, WhatsApp, Discord, Slack) -->
  <meta property="og:site_name" content="I.S Moringa — Lightbearer Adventures" />
  <meta property="og:type" content="video.other" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:title" content="${escapeHtml(reel.title)}" />
  <meta property="og:description" content="${escapeHtml(reel.description)}" />
  <meta property="og:image" content="${reel.posterUrl}" />
  <meta property="og:image:width" content="1080" />
  <meta property="og:image:height" content="1920" />
  <meta property="og:video" content="${reel.videoUrl}" />
  <meta property="og:video:url" content="${reel.videoUrl}" />
  <meta property="og:video:secure_url" content="${reel.videoUrl}" />
  <meta property="og:video:type" content="video/mp4" />
  <meta property="og:video:width" content="1080" />
  <meta property="og:video:height" content="1920" />

  <!-- Twitter / X Video Player Card -->
  <meta name="twitter:card" content="player" />
  <meta name="twitter:title" content="${escapeHtml(reel.title)}" />
  <meta name="twitter:description" content="${escapeHtml(reel.description)}" />
  <meta name="twitter:image" content="${reel.posterUrl}" />
  <meta name="twitter:player" content="${reel.videoUrl}" />
  <meta name="twitter:player:stream" content="${reel.videoUrl}" />
  <meta name="twitter:player:stream:content_type" content="video/mp4" />
  <meta name="twitter:player:width" content="1080" />
  <meta name="twitter:player:height" content="1920" />

  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
      background: radial-gradient(circle at top, #065f46 0%, #052e16 55%, #020617 100%);
      color: #fffbeb;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 24px 16px 48px;
    }
    .wrap {
      width: 100%;
      max-width: 440px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #fde68a;
      text-decoration: none;
    }
    .player-shell {
      width: 100%;
      aspect-ratio: 9 / 16;
      max-height: 70vh;
      background: #000;
      border-radius: 24px;
      overflow: hidden;
      border: 2px solid rgba(245, 158, 11, 0.55);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    video {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
      background: #000;
    }
    h1 {
      font-size: 20px;
      line-height: 1.25;
      text-align: center;
      color: #fef3c7;
    }
    p {
      font-size: 14px;
      line-height: 1.5;
      text-align: center;
      color: rgba(255, 251, 235, 0.85);
    }
    .ctas {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 14px 18px;
      border-radius: 999px;
      font-size: 15px;
      font-weight: 800;
      text-decoration: none;
      transition: transform 0.15s ease;
    }
    .btn:active { transform: scale(0.98); }
    .btn-primary {
      background: linear-gradient(90deg, #f59e0b, #fbbf24);
      color: #052e16;
      box-shadow: 0 10px 26px rgba(245, 158, 11, 0.35);
    }
    .btn-secondary {
      background: rgba(255, 255, 255, 0.12);
      color: #fffbeb;
      border: 1px solid rgba(255, 255, 255, 0.28);
    }
    .reel-nav {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 6px;
    }
    .reel-pill {
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      color: #fde68a;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(253, 230, 138, 0.25);
    }
    .reel-pill.active {
      background: #10b981;
      color: #022c22;
      border-color: #10b981;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <a class="brand" href="https://ismoringa.com/">🌱 I.S MORINGA • LIGHTBEARER ADVENTURES</a>
    <div class="player-shell">
      <video controls playsinline preload="none" poster="${reel.posterUrl}" src="${reel.videoUrl}"></video>
    </div>
    <h1>${escapeHtml(reel.title)}</h1>
    <p>${escapeHtml(reel.description)}</p>
    <div class="ctas">
      <a class="btn btn-primary" href="${primaryHref}">${escapeHtml(reel.primaryCtaLabel)}</a>
      <a class="btn btn-secondary" href="${secondaryHref}">${escapeHtml(reel.secondaryCtaLabel)}</a>
    </div>
    <div class="reel-nav">
      <a class="reel-pill ${reel.id === 'reel1' ? 'active' : ''}" href="/watch/reel1${safeQs}">Reel #1: Great Tree</a>
      <a class="reel-pill ${reel.id === 'reel2' ? 'active' : ''}" href="/watch/reel2${safeQs}">Reel #2: 6 Ancients</a>
      <a class="reel-pill ${reel.id === 'reel3' ? 'active' : ''}" href="/watch/reel3${safeQs}">Reel #3: Recipes</a>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
};
