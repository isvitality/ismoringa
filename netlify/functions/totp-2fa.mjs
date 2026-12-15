// netlify/functions/totp-2fa.mjs
// Vivace-Only RFC 6238 Authenticator App 2FA API (GET status / POST begin_setup, confirm_setup, verify, disable)

import { verifyVivaceOnly, jsonResponse } from './_preflight-core.mjs';
import {
  getClientIp,
  checkPinBruteForce,
  recordPinFailure,
  clearPinFailures,
} from './_security-guardian.mjs';
import {
  generateTotpSecret,
  encryptTotpSecret,
  decryptTotpSecret,
  buildOtpAuthUri,
  verifyTotpCodeWithStep,
  generateRecoveryCodes,
  consumeRecoveryCode,
  loadVivaceTotpConfig,
  saveVivaceTotpConfig,
} from './_totp-2fa-core.mjs';

export default async (request) => {
  if (request.method === 'OPTIONS') return jsonResponse({ ok: true });

  const auth = await verifyVivaceOnly(request);
  if (!auth.ok) return jsonResponse({ ok: false, error: auth.error }, auth.status);

  const ip = getClientIp(request);

  if (request.method === 'GET') {
    const cfg = await loadVivaceTotpConfig();
    return jsonResponse({
      ok: true,
      enabled: Boolean(cfg.enabled),
      hasPending: Boolean(cfg.pendingEncryptedSecret),
      enabledAt: cfg.enabledAt || null,
      recoveryCodesRemaining: Array.isArray(cfg.recoveryCodeHashes) ? cfg.recoveryCodeHashes.length : 0,
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed.' }, 405);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const action = String(body.action || '').trim().toLowerCase();
  const code = String(body.code || '').trim();
  const cfg = await loadVivaceTotpConfig();

  // 1. begin_setup: generates Base32 secret & pendingEncryptedSecret (does NOT enable yet — anti-lockout)
  if (action === 'begin_setup') {
    const secret = generateTotpSecret();
    const otpauthUri = buildOtpAuthUri({
      secret,
      accountName: auth.email,
      issuer: 'I.S. Moringa Founder OS',
    });
    const saved = await saveVivaceTotpConfig({
      ...cfg,
      pendingEncryptedSecret: encryptTotpSecret(secret),
    });
    if (!saved) {
      return jsonResponse({ ok: false, error: 'Failed to store pending 2FA secret.' }, 500);
    }
    return jsonResponse({ ok: true, secret, otpauthUri });
  }

  // Rate-limit all code-verification actions (max 5 failed attempts / 15 min per IP + handle)
  const guard = checkPinBruteForce(ip, `totp:${auth.email}`);
  if (!guard.allowed) {
    return jsonResponse(
      {
        ok: false,
        error: `Too many failed 2FA attempts. Cooldown active (${Math.ceil(guard.retryAfterSec / 60)}m remaining).`,
      },
      429
    );
  }

  // 2. confirm_setup: requires live 6-digit phone code before enabling + returns 8 one-time recovery codes
  if (action === 'confirm_setup') {
    const pendingSecret = decryptTotpSecret(cfg.pendingEncryptedSecret);
    if (!pendingSecret) {
      return jsonResponse({ ok: false, error: 'No pending setup found. Click Setup Authenticator 2FA first.' }, 400);
    }
    const check = verifyTotpCodeWithStep(pendingSecret, code, null, 1);
    if (!check.valid) {
      recordPinFailure(ip, `totp:${auth.email}`);
      return jsonResponse({ ok: false, error: '6-digit Authenticator code did not match. Check phone clock & retry.' }, 400);
    }
    clearPinFailures(ip, `totp:${auth.email}`);
    const { plainCodes, hashedCodes } = generateRecoveryCodes(8);
    const saved = await saveVivaceTotpConfig({
      enabled: true,
      encryptedSecret: cfg.pendingEncryptedSecret,
      pendingEncryptedSecret: null,
      recoveryCodeHashes: hashedCodes,
      lastUsedStep: check.matchedStep,
      enabledAt: new Date().toISOString(),
    });
    if (!saved) {
      return jsonResponse({ ok: false, error: 'Failed to activate 2FA.' }, 500);
    }
    return jsonResponse({
      ok: true,
      enabled: true,
      recoveryCodes: plainCodes,
      recoveryCodesRemaining: hashedCodes.length,
    });
  }

  // 3. verify: validates a live 6-digit TOTP code OR consumes a one-time recovery code
  if (action === 'verify') {
    if (!cfg.enabled || !cfg.encryptedSecret) {
      return jsonResponse({ ok: true, verified: true, enabled: false });
    }
    const activeSecret = decryptTotpSecret(cfg.encryptedSecret);
    if (!activeSecret) {
      return jsonResponse({ ok: false, error: 'Stored 2FA secret could not be decrypted.' }, 500);
    }
    const check = verifyTotpCodeWithStep(activeSecret, code, cfg.lastUsedStep, 1);
    if (check.valid) {
      clearPinFailures(ip, `totp:${auth.email}`);
      await saveVivaceTotpConfig({ ...cfg, lastUsedStep: check.matchedStep });
      return jsonResponse({
        ok: true,
        verified: true,
        usedRecoveryCode: false,
        recoveryCodesRemaining: (cfg.recoveryCodeHashes || []).length,
      });
    }
    const rec = consumeRecoveryCode(cfg.recoveryCodeHashes, code);
    if (rec.matched) {
      clearPinFailures(ip, `totp:${auth.email}`);
      await saveVivaceTotpConfig({ ...cfg, recoveryCodeHashes: rec.remainingHashes });
      return jsonResponse({
        ok: true,
        verified: true,
        usedRecoveryCode: true,
        recoveryCodesRemaining: rec.remainingHashes.length,
      });
    }
    recordPinFailure(ip, `totp:${auth.email}`);
    return jsonResponse({ ok: false, error: 'Invalid 6-digit Authenticator code or recovery code.' }, 401);
  }

  // 4. disable: requires live 6-digit TOTP code OR recovery code (stolen session cookie alone cannot disable)
  if (action === 'disable') {
    if (!cfg.enabled || !cfg.encryptedSecret) {
      return jsonResponse({ ok: true, enabled: false });
    }
    const activeSecret = decryptTotpSecret(cfg.encryptedSecret);
    const check = activeSecret ? verifyTotpCodeWithStep(activeSecret, code, cfg.lastUsedStep, 1) : { valid: false };
    const rec = check.valid ? { matched: false } : consumeRecoveryCode(cfg.recoveryCodeHashes, code);
    if (!check.valid && !rec.matched) {
      recordPinFailure(ip, `totp:${auth.email}`);
      return jsonResponse({ ok: false, error: 'Valid 6-digit Authenticator code or recovery code required to disable 2FA.' }, 401);
    }
    clearPinFailures(ip, `totp:${auth.email}`);
    await saveVivaceTotpConfig({
      enabled: false,
      encryptedSecret: null,
      pendingEncryptedSecret: null,
      recoveryCodeHashes: [],
      lastUsedStep: null,
      enabledAt: null,
    });
    return jsonResponse({ ok: true, enabled: false });
  }

  return jsonResponse({ ok: false, error: 'Unknown action.' }, 400);
};
