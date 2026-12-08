// netlify/functions/preflight-audit.mjs
// Layer 1 & Layer 2: Fast $0.00 Live Pre-Flight Spot-Check & Silent Post-Save Pulse (Vivace-Only)

import {
  verifyVivaceOnly,
  jsonResponse,
  run11PillarAudit,
  appendAuditLog,
} from './_preflight-core.mjs';

export default async (request) => {
  if (request.method === 'OPTIONS') return jsonResponse({ ok: true });

  const auth = await verifyVivaceOnly(request);
  if (!auth.ok) return jsonResponse({ ok: false, error: auth.error }, auth.status);

  let trigger = 'post-save';
  try {
    if (request.method === 'POST') {
      const body = await request.json();
      if (body?.trigger) trigger = String(body.trigger).slice(0, 32);
    }
  } catch {}

  const origin = new URL(request.url).origin;
  const result = await run11PillarAudit(origin);
  const { record, logs } = await appendAuditLog({
    layer: trigger === 'post-save' ? 'Layer 2 (Post-Save Pulse)' : 'Layer 1 (Spot-Check)',
    trigger,
    actor: auth.email,
    ...result,
  });

  return jsonResponse({
    ok: true,
    ...result,
    record,
    logsCount: logs.length,
  });
};
