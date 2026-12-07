# I.S. Moringa × TrueSpark × I.S. Opportunity Hunter × I.S. Omni Operations — Shared Ecosystem Handoff

**Last Updated:** 2026-12-07  
**Primary Brand:** I.S. Moringa — *The Arrival of the Moringa Trees & Lightbearer Adventures*  
**Book Co-Authors:** Christopher Vivace & Jody Pope (`© 2025 I.S Verse Publishing`, `info@ismoringa.com`)  
**Live Production Domain:** `https://ismoringa.com` (Netlify Site ID: `53085f45-20f5-4994-ba32-2517aaa30814`)  
**Companion App Mount:** `https://ismoringa.com/play/` (Admin Command Studio: `https://ismoringa.com/play/admin`)  
**Supabase Project:** `zixbdnbhoquiewgtzemq.supabase.co`  
**GitHub Repos:**
- Marketing Site + 3D Assets + Reels + Rules: `https://github.com/isvitality/ismoringa.git`
- Companion React App (`/play/`): `https://github.com/Sky-Wave-Roofing-Organization/codexlightbearsappversion.git`

---

## 1. Mandatory Shared Operating Rule (A.I & L.I Live Verification Loop)

Every agent across **I.S. Moringa**, **TrueSpark**, **I.S. Opportunity Hunter**, and **I.S. Omni Operations** MUST follow the live test-fix-retest rule (`d:\Downloads\ismoringa\.agents\rules\live-verification-loop.md`):

1. **Build & Deploy** cleanly.
2. **Go In & Actually Test Live** — click the buttons, submit the forms, inspect console errors and network responses. Never assume a build works just because it compiled.
3. **See the Real Result** — observe actual rendered UI and runtime behavior.
4. **Fix Immediately** if anything breaks, stalls, or feels off.
5. **Re-Test & Explore Neighboring Flows** — after confirming one flow works, immediately test adjacent buttons/routes to catch cascading breaks.
6. **Crash-Proof UI** — wrap route trees in an `ErrorBoundary`, safely parse nullable/stringified DB fields (`safeParseArray`), and never rely on fragile assumptions about nullable DB columns.

---

## 2. TrueSpark Bridge — 3D Living Companion & Cloud Physics Parity

**Live Engine:** `https://ismoringa.com/js/moringa-living-companion.js` (loaded on BOTH `ismoringa.com/*` and `ismoringa.com/play/*`)  
**Global Bridge API:** `window.ISMoringaCompanion` (`selectCharacter(id, announce)`, `speakThought(msg, opts)`, `triggerTwirl()`, `fireMoringaLaser()`, `scrollPageWithLaser()`, `startAutoScrollLaserTour()`)

### Implemented TrueSpark 3D Cloud Physics & Polite Back-Off Spec
- **Emerge → Adaptive Read → Absorb Back Into Mind:**
  - `#mc-thought-bubble` width `396px`, `max-width: calc(100vw - 24px)`.
  - Smooth `360ms cubic-bezier(0.22, 1, 0.36, 1)` transform/opacity transition anchored to the companion's crown (`transform-origin: bottom right` / flipped corners).
  - Absorbed state (`.mc-hidden`): `opacity: 0; pointer-events: none; transform: translate3d(0, 18px, 0) scale(0.28);`.
  - **Centered Cloud Safe Zone:** `.mc-cloud-inner { padding: 32px 46px 30px 46px; }`.
  - **Adaptive Read Duration:** `Math.min(13000, Math.max(5200, wordCount * 280 + 2600))`.
- **Universal Polite Form-Field, Canvas & Stripe Back-Off (`650ms` tab debounce):**
  - Watches `focusin` + `pointerdown` on any external `input`, `textarea`, `select`, `canvas` (including 3D globe map & e-sign signature pads), `[contenteditable="true"]`, and Stripe fields (`.StripeElement`, `iframe[name*="stripe"]`), ignoring `#is-moringa-companion` internal controls.
  - Immediately absorbs the cloud and glides to the quiet bottom-right corner (`returnHomePerch()`), suppressing chase-flight and unsolicited thoughts until `650ms` after focus leaves all work fields.
- **All 12 Rigged 3D Beings Live (WebP-compressed GLBs):**
  - Sacred Tree: `/assets/moringa-living-tree-3d.glb`
  - 5 Modern Lightbearers: `/assets/lumo-3d.glb`, `zyntra-3d.glb`, `choko-3d.glb`, `froska-3d.glb`, `lumina-3d.glb`
  - 6 Ancient Lightbearers (Chapters 5–7): `/assets/models/ancient-blaze.glb`, `ancient-frost.glb`, `ancient-shock.glb`, `ancient-aqua.glb`, `ancient-terra.glb`, `ancient-gale.glb`
  - 3D Portraits: `/images/ancient/{blaze,frost,shock,aqua,terra,gale}.png`

---

## 3. I.S. Omni Operations Bridge — Live Video Reels & 7-Day Social Launch Pack

All vertical `9:16` HD (`1080×1920`, H.264 + AAC `+faststart`) Reels are voiced with the **cloned Great Tree voice (`ISMoringaGreatTree01`, MiniMax `speech-02-hd`)** + `Lively_Girl` and hosted live for direct playback, download, and social scheduler ingestion:

| Reel | Live URL | Size / Length | Primary CTA |
|---|---|---|---|
| **Reel #1: The Great Tree Awakens** | `https://ismoringa.com/videos/reels/reel_01_great_tree_awakens.mp4` | `10.83 MB` / `29s` | `https://ismoringa.com/go/book` |
| **Reel #2: The 6 Ancient Lightbearers Rise** | `https://ismoringa.com/videos/reels/reel_02_ancient_lightbearers_rise.mp4` | `3.48 MB` / `24s` | `https://ismoringa.com/play/characters` |
| **Reel #3: Eat. Transform. Shine.** | `https://ismoringa.com/videos/reels/reel_03_moringa_recipe_magic.mp4` | `3.92 MB` / `24s` | `https://ismoringa.com/go/app` |

### Admin Marketing & Omni-Bridge Hub (`https://ismoringa.com/play/admin`)
Inside `/play/admin`, `MarketingOmniStudio.tsx` provides:
- **🎬 Video Reels Vault:** Inline playback, 1-click MP4 download, 1-click Copy Caption & Hashtags.
- **📱 7-Day Social Launch Calendar:** Ready for TikTok, Instagram Reels, YouTube Shorts, Facebook, LinkedIn/X.
- **🌉 Omni-Bridge JSON Exporters:** 1-click structured JSON payload export for **TrueSpark**, **I.S. Opportunity Hunter**, and **I.S. Omni Operations** (`controlplane:AgentRegistry`).
- **📚 KDP & 3D Asset Vault:** 1-click live 3D Being summon buttons + KDP print package paths.

---

## 4. I.S. Opportunity Hunter Bridge — Tracked QR Shortlinks & Partner Funnel

All tracked shortlinks route through Netlify Function `netlify/functions/go.mjs` (`/go/*`):
- **Book Funnel:** `https://ismoringa.com/go/book`
- **App Funnel:** `https://ismoringa.com/go/app`
- **Full Journey:** `https://ismoringa.com/go/journey`
- **Modern Lightbearers (Levels 1–5):** `/go/lumo`, `/go/zyntra`, `/go/choko`, `/go/froska`, `/go/lumina`
- **Ancient Lightbearers (Chapters 5–7):** `/go/blaze`, `/go/frost`, `/go/shock`, `/go/aqua`, `/go/terra`, `/go/gale`

### Opportunity Hunter Target Verticals
1. **Elementary Schools & After-School Nutrition Programs** — Book + Free Companion App + Moringa Recipe Quests.
2. **Independent Bookstores & Children's Health Boutiques** — Collector's Edition Hardcover/Paperback (0 errors in KDP Print Previewer, 17/17 verified interior QR codes).
3. **Wellness / Superfood Brands & Family Influencers** — Co-branded Recipe Quest challenges & 3D World Map activations.
4. **Authors & Publishers (TrueSpark Cross-Sell)** — Live showcase of how a physical children's book bridges into an interactive 3D companion (`localprolaunchpad.com/3d-companion-studio/books?ref=ismoringa`).

---

## 5. KDP Collector's Edition Print Package (0 Errors Verified)

Clean upload folder: `E:\googlebackup\supabaseimages\finalbook\Print Version\KDP_READY_2026\`
1. `1_UPLOAD_INTERIOR_Both_Hardcover_and_Paperback_8.25x11_124p.pdf` (124 pages, full bleed 300 DPI, 17/17 QR codes verified)
2. `2_UPLOAD_HARDCOVER_COVER_8.25x11_124p.pdf` (`0.480"` spine, 0 errors in KDP Print Previewer)
3. `3_UPLOAD_PAPERBACK_COVER_8.25x11_124p.pdf` (`0.291"` spine, ready for Paperback draft)
