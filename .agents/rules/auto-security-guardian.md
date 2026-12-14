# I.S. Ecosystem Auto-Triggered Security Guardian Rule (I.S. Moringa)

Applies automatically to `d:\Downloads\ismoringa` and its companion `/play/` app.

## Trigger A — Sensitive-File Pre-Deploy Auto-Gate (MANDATORY)
Whenever a change touches ANY file matching:
- `*auth*`, `*login*`, `*session*`, `*webhook*`, `*stripe*`, `*whop*`, `*checkout*`, `*billing*`, `*studio*`, `*sponsor*`, `*bridge*`, `*ecosystem*`, `*upload*`, `*storage*`, `*rls*`, `*.sql`, `netlify/functions/*`

Before deploying to PROD (`https://ismoringa.com`), the agent **MUST**:
1. Run **Stage A (Vulnerability Finder)** + **Stage B (Skeptical Validator)** per `.agents/skills/is-security-audit-dual-agent/SKILL.md` against **Seals S11–S14**:
   - **S11:** Payment-verified fulfillment & publish gate (no client-driven status elevation).
   - **S12:** Constant-time secret verification (`timingSafeSecretEqual` from `netlify/functions/_security-guardian.mjs` — never `===`/`!==`) + IP rate limiting.
   - **S13:** Zero HTML/XSS injection (`escapeHtml`), HTTP(S)-only URL validation (`isValidHttpUrl`), and explicit checkout hostname allowlists.
   - **S14:** `Cache-Control: private, no-store, max-age=0` + `Vary: CF-IPCountry, X-NF-Geo` + `<= 2048` byte base64 geo cap on personalized/geo APIs, and non-enumerating auth responses.
2. Run a secret regex scan (`0` leaked keys/tokens).
3. Run live HTTP probes post-deploy confirming `401/403` on unauthenticated admin/founder/bridge/write endpoints and `private, no-store` headers on geo/session endpoints.

## Trigger D — Monthly Dynamic Red-Team Pass (Local/Staging ONLY!)
- Run `strix -n -t http://localhost:8888 --scan-mode quick --max-budget 5` ONLY against local/staging with dummy keys.
- **NEVER** aim Strix at live PROD (`https://ismoringa.com`) or live production Supabase/Stripe/Whop credentials.
