// netlify/functions/founder-preflight.mjs
// Layer 4: 11-Pillar I.S. Moringa Founder Cockpit Pre-Flight (Vivace-Only)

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

  const url = new URL(request.url);
  const trigger = url.searchParams.get('trigger') === 'auto-session' ? 'auto-session' : 'manual';
  const result = await run11PillarAudit(url.origin);

  const { record, logs } = await appendAuditLog({
    layer: 'Layer 4 (11-Pillar Founder)',
    trigger,
    actor: auth.email,
    ...result,
  });

  return jsonResponse({
    ok: true,
    ...result,
    record,
    logs,
  });
};
