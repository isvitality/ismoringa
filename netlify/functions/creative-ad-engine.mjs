// netlify/functions/creative-ad-engine.mjs
// I.S. Moringa — Vivace-Only L.I. Creative Ad Engine, 6-Platform Algorithmic Hooks,
// Vault-First -> Endless Fresh Drops & 2x/Day Wild 3D Blender Time-Travel Showstoppers.
//
// Routes (via netlify.toml):
//   GET  /api/owner/creative-ad-engine/blueprint
//   POST /api/owner/creative-ad-engine/generate-campaign
//   POST /api/owner/creative-ad-engine/dispatch-3d-showstopper

import {
  verifyVivaceOnly,
  jsonResponse,
  getSupabaseEnv,
} from './_preflight-core.mjs';

const VAULT_STATE_SLUG = '__sys_creative_vault_state';
const TRUESPARK_ENQUEUE_URL = 'https://truesparkconnect.com/api/factory/enqueue';

const REALITIES = [
  {
    key: 'book',
    label: '📖 Book & Audiobook Lovers',
    audience: 'Readers, Fantasy/Mythology & Audiobook Lovers',
    peakUtcHours: ['14:00', '18:00', '01:00'],
    headline: 'Enter The Arrival of the Moringa Trees',
    url: 'https://ismoringa.com/?reality=book',
    vaultAssets: [
      { id: 'book-cover-main', title: 'The Arrival of the Moringa Trees — Collector’s Cover', mediaUrl: 'https://ismoringa.com/images/arrivalcovernew.png', thumbUrl: 'https://ismoringa.com/images/arrivalcovernew.png', type: 'image' },
      { id: 'book-reel-01', title: 'Reel #1: The Great Tree Awakens (9:16 HD)', mediaUrl: 'https://ismoringa.com/videos/reels/reel_01_great_tree_awakens.mp4', thumbUrl: 'https://ismoringa.com/videos/reels/poster_01.jpg', type: 'video' },
      { id: 'book-audiobook-ch0', title: 'Great Tree First-Person Audiobook Preview', mediaUrl: 'https://ismoringa.com/assets/audiobook/00_Opening_Credits_and_Welcome.mp3', thumbUrl: 'https://ismoringa.com/images/arrivalcovernew.png', type: 'audio' },
    ],
  },
  {
    key: 'vitality',
    label: '🌿 Natural Health & Vitality',
    audience: 'Natural Health, Holistic & Superfood Seekers',
    peakUtcHours: ['13:00', '17:00', '00:00'],
    headline: 'Unlock Pure Moringa Vitality (90+ Nutrients)',
    url: 'https://ismoringa.com/?reality=vitality',
    vaultAssets: [
      { id: 'vitality-logo', title: 'I.S. Moringa Vitality Crest & Pure Superfood Story', mediaUrl: 'https://ismoringa.com/images/ismoringalogo.png', thumbUrl: 'https://ismoringa.com/images/ismoringalogo.png', type: 'image' },
      { id: 'vitality-smoothie-mix', title: 'Moringa Smoothie Mix — 90+ Bioavailable Nutrients', mediaUrl: 'https://ismoringa.com/images/morginasmoothiemixproduct.webp', thumbUrl: 'https://ismoringa.com/images/morginasmoothiemixproduct.webp', type: 'image' },
    ],
  },
  {
    key: 'recipes',
    label: '🍫 5-Minute Superfood Kitchen',
    audience: 'Smoothie, Fitness & Healthy Family Kitchens',
    peakUtcHours: ['12:30', '16:30', '23:00'],
    headline: '5-Minute Moringa Smoothies, Chocolate & Pancakes',
    url: 'https://ismoringa.com/?reality=recipes',
    vaultAssets: [
      { id: 'recipes-reel-03', title: 'Reel #3: Eat. Transform. Shine. (5 Moringa Recipes)', mediaUrl: 'https://ismoringa.com/videos/reels/reel_03_moringa_recipe_magic.mp4', thumbUrl: 'https://ismoringa.com/videos/reels/poster_03.jpg', type: 'video' },
      { id: 'recipes-choc', title: 'Choko’s Moringa Chocolate Milk Mix', mediaUrl: 'https://ismoringa.com/images/morginachocolatemix.webp', thumbUrl: 'https://ismoringa.com/images/morginachocolatemix.webp', type: 'image' },
      { id: 'recipes-bites', title: 'Zyntra’s Moringa Energy Bites', mediaUrl: 'https://ismoringa.com/images/morginabitesproduct.webp', thumbUrl: 'https://ismoringa.com/images/morginabitesproduct.webp', type: 'image' },
      { id: 'recipes-pops', title: 'Froska’s Cooling Moringa Popsicles', mediaUrl: 'https://ismoringa.com/images/froskamoringapopsicles.webp', thumbUrl: 'https://ismoringa.com/images/froskamoringapopsicles.webp', type: 'image' },
    ],
  },
  {
    key: 'lightbearer',
    label: '✨ 3D Lightbearer Universe',
    audience: 'Gamers, Families & Collectible Card Fans',
    peakUtcHours: ['19:00', '22:00', '02:00'],
    headline: 'Choose Your Lightbearer (HeroLume, Choko, Froska, Lumina, Lumo, Zyntra)',
    url: 'https://ismoringa.com/?reality=lightbearer',
    vaultAssets: [
      { id: 'lb-reel-02', title: 'Reel #2: The 6 Ancient Lightbearers Rise (3D)', mediaUrl: 'https://ismoringa.com/videos/reels/reel_02_ancient_lightbearers_rise.mp4', thumbUrl: 'https://ismoringa.com/videos/reels/poster_02.jpg', type: 'video' },
      { id: 'lb-blaze', title: 'Blaze — Ancient Fire Guardian 3D Portrait', mediaUrl: 'https://ismoringa.com/images/ancient/blaze.png', thumbUrl: 'https://ismoringa.com/images/ancient/blaze.png', type: 'image' },
      { id: 'lb-frost', title: 'Frost — Ancient Ice Guardian 3D Portrait', mediaUrl: 'https://ismoringa.com/images/ancient/frost.png', thumbUrl: 'https://ismoringa.com/images/ancient/frost.png', type: 'image' },
      { id: 'lb-terra', title: 'Terra — Ancient Earth Guardian 3D Portrait', mediaUrl: 'https://ismoringa.com/images/ancient/terra.png', thumbUrl: 'https://ismoringa.com/images/ancient/terra.png', type: 'image' },
    ],
  },
  {
    key: 'global',
    label: '🌍 Global Roots & Diaspora',
    audience: 'Jamaica, Caribbean & Global Wellness Diaspora',
    peakUtcHours: ['13:00', '17:30', '00:30'],
    headline: 'From Ancient Roots to a Connected World',
    url: 'https://ismoringa.com/?reality=global',
    vaultAssets: [
      { id: 'global-tree-bg', title: 'I.S. Moringa Global Sacred Grove', mediaUrl: 'https://ismoringa.com/images/morginabookbackground.webp', thumbUrl: 'https://ismoringa.com/images/morginabookbackground.webp', type: 'image' },
    ],
  },
];

const PLATFORM_KITS = [
  {
    id: 'tiktok',
    name: '🎵 TikTok',
    rule: '0–2s visual pattern interrupt + 100% completion loop + comment-bait question ("Comment TREE").',
    bio: '🌿 I.S. Moringa — Ancient Superfood Meets Living 3D Fantasy\n📖 The Arrival of the Moringa Trees • Vitality • Lightbearer World\n👇 Enter Your Reality:',
    link: 'https://ismoringa.com/?reality=vitality&utm_source=tiktok&utm_campaign=profile-bio',
    ctaPrompt: 'Comment TREE and I’ll drop your Lightbearer starter reality!',
  },
  {
    id: 'instagram',
    name: '📸 Instagram Reels',
    rule: 'Shares-to-DM & Saves outweigh likes 5:1. Use high-contrast carousel/reel hook + "Save this recipe / Send to a friend".',
    bio: '✨ I.S. Moringa • Vitality • Story • Lightbearer World\n📖 Read & Listen to The Arrival of the Moringa Trees\n🍫 Recipes + Pure Moringa Shop 👇',
    link: 'https://ismoringa.com/?reality=recipes&utm_source=instagram&utm_campaign=profile-bio',
    ctaPrompt: 'Save this 5-minute recipe & send it to a parent who loves healthy kids snacks!',
  },
  {
    id: 'youtube_shorts',
    name: '▶️ YouTube Shorts',
    rule: 'Viewed-vs-Swiped-Away > 75% in first 1.5s + curiosity-gap title < 58 chars + pinned comment reality link.',
    bio: 'Official I.S. Moringa channel — pure Moringa vitality, 5-minute superfood recipes, The Arrival of the Moringa Trees audiobook & the 3D Lightbearer universe.',
    link: 'https://ismoringa.com/?reality=book&utm_source=youtube_shorts&utm_campaign=profile-bio',
    ctaPrompt: 'Tap the pinned link to hear The Great Tree narrate Chapter 1 live!',
  },
  {
    id: 'facebook',
    name: '📘 Facebook & Groups',
    rule: 'Story-driven emotional opener + 1-question community poll in line 3 drives organic comment velocity.',
    bio: 'I.S. Moringa — Connecting health, story & imagination. Discover pure Moringa vitality, family recipes, The Arrival of the Moringa Trees & the Lightbearer world.',
    link: 'https://ismoringa.com/?reality=global&utm_source=facebook&utm_campaign=profile-bio',
    ctaPrompt: 'Which Lightbearer power would your family pick first — Fire, Ice, Lightning, Water, Earth, or Wind?',
  },
  {
    id: 'x',
    name: '𝕏 X / Threads',
    rule: 'Bold contrarian 1-liner ("Most supplements are synthetic dust. One tree has 90+ bioavailable nutrients...") + direct link.',
    bio: 'Pure Moringa Vitality 🌿 • The Arrival of the Moringa Trees 📖 • 3D Lightbearer Universe ✨',
    link: 'https://ismoringa.com/?reality=vitality&utm_source=x&utm_campaign=profile-bio',
    ctaPrompt: 'Most supplements are synthetic dust. One ancient tree packs 90+ bioavailable nutrients.',
  },
  {
    id: 'telegram',
    name: '✈️ Telegram / WhatsApp',
    rule: 'Insider VIP drop tone + forwardable 1-tap invite link for dark-social sharing.',
    bio: '🌿 Official I.S. Moringa Drops — Fresh Vitality Recipes, Audiobook Chapters & 3D Lightbearer Releases.',
    link: 'https://ismoringa.com/?reality=lightbearer&utm_source=telegram&utm_campaign=profile-bio',
    ctaPrompt: 'Forward this drop to 1 family member — unlock the 3D Lightbearer world free 👇',
  },
];

const SHOWSTOPPER_DROPS = [
  {
    id: 'great_tree_portal',
    slotUtc: '14:00 UTC (9:00 AM EST)',
    reality: 'book',
    title: 'The Great Moringa Tree Time-Travel Portal',
    brief: 'Blender 4.1 9:16 60fps — The Great Moringa Tree bursting through a golden emerald Time-Travel Portal with swirling bioluminescent leaves & floating vitality droplets.',
  },
  {
    id: 'lightbearer_rift',
    slotUtc: '00:30 UTC (7:30 PM EST)',
    reality: 'lightbearer',
    title: 'Lightbearer Dimensional Rift Convergence',
    brief: 'Blender 4.1 9:16 60fps — HeroLume, Choko & Lumina stepping out of a glowing dimensional rift holding Level-5 Lightbearer energy spheres.',
  },
  {
    id: 'book_cinematic_vortex',
    slotUtc: '14:00 UTC (9:00 AM EST)',
    reality: 'book',
    title: 'Hardcover Cinematic Rainforest Vortex',
    brief: 'Blender 4.1 9:16 60fps — The hardcover of "The Arrival of the Moringa Trees" opening in mid-air as volumetric golden pages transform into a living 3D rainforest.',
  },
  {
    id: 'vitality_splash_slowmo',
    slotUtc: '00:30 UTC (7:30 PM EST)',
    reality: 'recipes',
    title: 'Hyper-Real Slow-Mo Moringa Emerald Vortex',
    brief: 'Blender 4.1 9:16 60fps — Hyper-real slow-motion Moringa emerald smoothie & dark chocolate vortex colliding with luminous morning sunlight.',
  },
];

const FRESH_HOOK_BANK = [
  'Why ancient healers called Moringa the "Miracle Tree" — and how kids actually beg for it in 5 minutes 🌿✨',
  'Stop fighting kids to eat greens. Turn breakfast into a Level-5 Lightbearer transformation instead ⚡🥣',
  'What happens when a children’s fantasy book comes alive with 12 rigged 3D Guardians & a live World Map? 📖🌍',
  '90+ bioavailable nutrients, zero synthetic dust — meet the living tree behind The Arrival of the Moringa Trees 🌳',
  'Listen for 10 seconds as The Great Tree itself narrates how the first Moringa seeds reached Earth 🎧✨',
];

function getTemporalContext(now = new Date()) {
  const utcH = now.getUTCHours();
  const estH = (utcH + 19) % 24;
  let daypart = 'Prime Evening';
  if (estH >= 5 && estH < 11) daypart = 'Morning Coffee';
  else if (estH >= 11 && estH < 17) daypart = 'Afternoon Rush';
  else if (estH >= 17 && estH < 22) daypart = 'Prime Evening';
  else daypart = 'Late-Night';

  const m = now.getUTCMonth() + 1;
  let season = 'Winter Holiday Magic';
  if (m >= 3 && m <= 5) season = 'Spring Renewal';
  else if (m >= 6 && m <= 8) season = 'Summer Vitality';
  else if (m >= 9 && m <= 11) season = 'Autumn Harvest';

  return { iso: now.toISOString(), daypart, season, estHour: estH };
}

function computeNextPeakIso(peakHours, bufferHours = 48) {
  const safeBuffer = Math.max(24, Math.min(72, Number(bufferHours) || 48));
  const earliest = new Date(Date.now() + safeBuffer * 60 * 60 * 1000);
  const candidates = [];
  for (let dayOffset = 0; dayOffset <= 2; dayOffset++) {
    for (const hhmm of peakHours || ['14:00', '00:30']) {
      const [hh, mm] = hhmm.split(':').map((n) => parseInt(n, 10) || 0);
      const d = new Date(Date.UTC(
        earliest.getUTCFullYear(),
        earliest.getUTCMonth(),
        earliest.getUTCDate() + dayOffset,
        hh,
        mm,
        0
      ));
      if (d.getTime() >= earliest.getTime()) candidates.push(d);
    }
  }
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return (candidates[0] || earliest).toISOString();
}

async function readVaultState() {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  const fallback = { usedAssetIds: [], usedHookIndices: [], lastDropIndex: -1, history: [] };
  if (!supaUrl || !serviceKey) return fallback;
  try {
    const res = await fetch(
      `${supaUrl}/rest/v1/qr_links?slug=eq.${VAULT_STATE_SLUG}&select=destination_url&limit=1`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` }, signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return fallback;
    const rows = await res.json();
    const raw = rows?.[0]?.destination_url;
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

async function writeVaultState(state) {
  const { supaUrl, serviceKey } = getSupabaseEnv();
  if (!supaUrl || !serviceKey) return false;
  try {
    const trimmed = {
      usedAssetIds: (state.usedAssetIds || []).slice(-100),
      usedHookIndices: (state.usedHookIndices || []).slice(-50),
      lastDropIndex: typeof state.lastDropIndex === 'number' ? state.lastDropIndex : -1,
      history: (state.history || []).slice(0, 30),
    };
    const res = await fetch(`${supaUrl}/rest/v1/qr_links`, {
      method: 'POST',
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        slug: VAULT_STATE_SLUG,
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

export default async (request) => {
  if (request.method === 'OPTIONS') return jsonResponse({ ok: true });

  const auth = await verifyVivaceOnly(request);
  if (!auth.ok) return jsonResponse({ ok: false, error: auth.error }, auth.status);

  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();
  const temporalContext = getTemporalContext();

  // 1. GET /api/owner/creative-ad-engine/blueprint
  if (request.method === 'GET' || path.endsWith('/blueprint')) {
    const vaultState = await readVaultState();
    const allVaultAssets = REALITIES.flatMap((r) => r.vaultAssets.map((a) => ({ ...a, reality: r.key })));
    const unusedCount = allVaultAssets.filter((a) => !vaultState.usedAssetIds.includes(a.id)).length;
    return jsonResponse({
      ok: true,
      temporalContext,
      mode: unusedCount > 0 ? 'vault_first' : 'fresh_drop',
      vaultStats: {
        totalAssets: allVaultAssets.length,
        usedCount: vaultState.usedAssetIds.length,
        remainingVaultCount: unusedCount,
      },
      realities: REALITIES,
      platformKits: PLATFORM_KITS,
      showstopperDrops: SHOWSTOPPER_DROPS,
      recentHistory: vaultState.history || [],
      factorySecretConfigured: Boolean(process.env.FACTORY_WEBHOOK_SECRET),
      omniWebhookConfigured: Boolean(process.env.OMNI_BAY_FACTORY_WEBHOOK_URL),
    });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {}

  // 2. POST /api/owner/creative-ad-engine/dispatch-3d-showstopper
  if (path.endsWith('/dispatch-3d-showstopper')) {
    const vaultState = await readVaultState();
    const nextIdx = (vaultState.lastDropIndex + 1) % SHOWSTOPPER_DROPS.length;
    const dropA = SHOWSTOPPER_DROPS[nextIdx];
    const dropB = SHOWSTOPPER_DROPS[(nextIdx + 1) % SHOWSTOPPER_DROPS.length];
    const drops = [dropA, dropB];

    const omniPayload = {
      source: 'ismoringa-factory',
      event: 'factory_brief_dispatch',
      target: 'blender_3d_time_travel_showstopper',
      brand: 'ismoringa',
      temporalContext,
      brief: `${temporalContext.daypart} • ${temporalContext.season} 2x/Day Wild 3D Blender Time-Travel Drops`,
      drops,
      callbackEnqueueUrl: TRUESPARK_ENQUEUE_URL,
      colabNotebook: 'colab_truespark_content_factory.ipynb (BRAND="ismoringa")',
    };

    let omniDispatched = false;
    let omniStatus = 'ready-manifest';
    const omniUrl = process.env.OMNI_BAY_FACTORY_WEBHOOK_URL || '';
    const factorySecret = process.env.FACTORY_WEBHOOK_SECRET || '';
    if (omniUrl) {
      try {
        const r = await fetch(omniUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(factorySecret ? { 'X-Factory-Secret': factorySecret } : {}),
          },
          body: JSON.stringify(omniPayload),
          signal: AbortSignal.timeout(6000),
        });
        omniDispatched = r.ok;
        omniStatus = `HTTP ${r.status}`;
      } catch (e) {
        omniStatus = e?.message || 'dispatch-error';
      }
    }

    vaultState.lastDropIndex = (nextIdx + 1) % SHOWSTOPPER_DROPS.length;
    vaultState.history = [
      {
        id: `3d-${Date.now()}`,
        ts: new Date().toISOString(),
        type: '3d_showstopper_pair',
        title: `${dropA.title} + ${dropB.title}`,
        status: omniDispatched ? 'dispatched_to_omni' : 'queued_manifest',
      },
      ...(vaultState.history || []),
    ].slice(0, 30);
    await writeVaultState(vaultState);

    return jsonResponse({
      ok: true,
      temporalContext,
      drops,
      omniDispatched,
      omniStatus,
      omniPayload,
    });
  }

  // 3. POST /api/owner/creative-ad-engine/generate-campaign
  const realityKey = String(body.reality || 'vitality').toLowerCase();
  const platformId = String(body.platform || 'tiktok').toLowerCase();
  const reality = REALITIES.find((r) => r.key === realityKey) || REALITIES[0];
  const platform = PLATFORM_KITS.find((p) => p.id === platformId) || PLATFORM_KITS[0];

  const vaultState = await readVaultState();
  const unusedAsset = reality.vaultAssets.find((a) => !vaultState.usedAssetIds.includes(a.id));

  let mode = 'vault_first';
  let chosenAsset = unusedAsset;
  let hookText = '';

  if (chosenAsset) {
    vaultState.usedAssetIds = [...vaultState.usedAssetIds, chosenAsset.id];
    hookText = `${reality.headline} — ${platform.ctaPrompt}`;
  } else {
    mode = 'fresh_drop';
    chosenAsset = reality.vaultAssets[0];
    let hookIdx = 0;
    for (let i = 0; i < FRESH_HOOK_BANK.length; i++) {
      if (!vaultState.usedHookIndices.includes(i)) {
        hookIdx = i;
        break;
      }
    }
    if (vaultState.usedHookIndices.length >= FRESH_HOOK_BANK.length) {
      vaultState.usedHookIndices = [];
    }
    vaultState.usedHookIndices = [...vaultState.usedHookIndices, hookIdx];
    hookText = `${FRESH_HOOK_BANK[hookIdx]} (${temporalContext.daypart} • ${temporalContext.season})`;
  }

  const campaignSlug = `${reality.key}-${platform.id}-${new Date().toISOString().slice(0, 10)}`;
  const ctaUrl = `https://ismoringa.com/?reality=${reality.key}&utm_source=${platform.id}&utm_campaign=${campaignSlug}`;
  const approvalBufferHours = Math.max(24, Math.min(72, Number(body.approvalBufferHours) || 48));
  const approvalNotice = `Allow 24–72 hours for ad platform review & approval before live delivery (scheduled +${approvalBufferHours}h buffer — not instant).`;
  const scheduledFor = computeNextPeakIso(reality.peakUtcHours, approvalBufferHours);
  const caption = `${hookText}\n\n👉 Enter your reality: ${ctaUrl}\n\n#ISMoringa #Lightbearers #Moringa #${reality.key}`;

  const trueSparkPayload = {
    brand: 'ismoringa',
    title: `${chosenAsset?.title || reality.headline} [${mode}]`,
    caption,
    mediaUrl: chosenAsset?.mediaUrl || 'https://ismoringa.com/images/arrivalcovernew.png',
    thumbUrl: chosenAsset?.thumbUrl || 'https://ismoringa.com/images/arrivalcovernew.png',
    ctaUrl,
    channels: body.allChannels
      ? ['tiktok', 'instagram', 'youtube_shorts', 'facebook', 'telegram']
      : [platform.id],
    scheduledFor,
    approvalBufferHours,
    approvalWindow: '24-72h',
    approvalNotice,
    source: 'ismoringa-creative-engine',
  };

  let trueSparkEnqueued = false;
  let trueSparkStatus = 'not-requested';
  if (body.enqueueToTrueSpark) {
    const factorySecret = process.env.FACTORY_WEBHOOK_SECRET || '';
    if (!factorySecret) {
      trueSparkStatus = 'FACTORY_WEBHOOK_SECRET not set (payload ready to copy)';
    } else {
      try {
        const r = await fetch(TRUESPARK_ENQUEUE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Factory-Secret': factorySecret,
          },
          body: JSON.stringify(trueSparkPayload),
          signal: AbortSignal.timeout(6000),
        });
        trueSparkEnqueued = r.ok;
        trueSparkStatus = `HTTP ${r.status}`;
      } catch (e) {
        trueSparkStatus = e?.message || 'enqueue-error';
      }
    }
  }

  vaultState.history = [
    {
      id: `cmp-${Date.now()}`,
      ts: new Date().toISOString(),
      type: mode,
      reality: reality.key,
      platform: platform.id,
      title: trueSparkPayload.title,
      scheduledFor,
      status: trueSparkEnqueued ? 'enqueued_truespark' : 'generated',
    },
    ...(vaultState.history || []),
  ].slice(0, 30);
  await writeVaultState(vaultState);

  return jsonResponse({
    ok: true,
    mode,
    temporalContext,
    reality: reality.key,
    platform: platform.id,
    scheduledFor,
    approvalBufferHours,
    approvalWindow: '24-72h',
    approvalNotice,
    ctaUrl,
    caption,
    asset: chosenAsset,
    trueSparkEnqueued,
    trueSparkStatus,
    trueSparkPayload,
  });
};
