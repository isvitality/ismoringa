// netlify/functions/preflight-logs.mjs
// Persistent Pre-Flight Audit Log API (GET latest 100 runs / DELETE clear history — Vivace-Only)

import {
  verifyVivaceOnly,
  jsonResponse,
  readAuditLogs,
  writeAuditLogs,
} from './_preflight-core.mjs';

export default async (request) => {
  if (request.method === 'OPTIONS') return jsonResponse({ ok: true });

  const auth = await verifyVivaceOnly(request);
  if (!auth.ok) return jsonResponse({ ok: false, error: auth.error }, auth.status);

  if (request.method === 'DELETE') {
    await writeAuditLogs([]);
    return jsonResponse({ ok: true, cleared: true, logs: [] });
  }

  const logs = await readAuditLogs();
  return jsonResponse({ ok: true, count: logs.length, logs });
};
