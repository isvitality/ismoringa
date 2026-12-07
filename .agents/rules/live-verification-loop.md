---
description: Mandatory A.I & L.I Live Verification Loop — Test, Observe, Fix, Re-Test, Explore Next Flow
alwaysApply: true
---

# I.S. Ecosystem A.I & L.I Live Verification Loop

Whenever shipping UI, routing, auth, media, or interactive feature changes across **I.S. Moringa**, **Lightbearer Adventures (`/play/`)**, **TrueSpark**, **I.S. Opportunity Hunter**, or **I.S. Omni Operations**, **NEVER assume a build or deploy works just because it compiled**.

## Mandatory Loop (How We Roll)
1. **Build & Deploy** the change cleanly.
2. **Go In & Actually Test It Live** (in the real browser or runtime):
   - Click the primary button/flow you just touched (e.g. Sign In, Complete Quest, Characters, 3D Being Summon, Admin Studio, Logout).
   - Check the browser console for runtime errors, uncaught exceptions, failed asset/API requests, or blank screens.
3. **See the Real Result** — observe what actually rendered and how it behaved.
4. **Fix Immediately** if anything breaks, stalls, or feels off.
5. **Re-Test the Fixed Flow**, then **Click the Next Neighboring Flow** (e.g. after testing Dashboard -> test Complete Quest -> test Characters -> test Admin) to catch cascading breaks before handing back to the user.
6. **Guard Against Crashes:** Wrap major React route trees in an `ErrorBoundary`, safely parse any JSON/DB fields (`safeParseArray`), and never rely on fragile assumptions about nullable DB columns.
