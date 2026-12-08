// netlify/functions/staging-release-preflight.mjs
// Layer 3: Staging Release Gate Check & 1-Click Behind-the-Scenes DEV -> PROD Promote (Vivace-Only)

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

  let body = {};
  try {
    body = await request.json();
  } catch {}

  const action = body?.action === 'promote' ? 'promote' : 'check';
  const origin = new URL(request.url).origin;
  const audit = await run11PillarAudit(origin);

  if (action === 'check') {
    const { record, logs } = await appendAuditLog({
      layer: 'Layer 3 (Staging Gate)',
      trigger: 'staging-gate',
      actor: auth.email,
      ...audit,
    });
    return jsonResponse({
      ok: true,
      canPromote: audit.status === 'GREEN',
      ...audit,
      record,
      logs,
    });
  }

  // Promote action: strictly locked until 100% GREEN
  if (audit.status !== 'GREEN') {
    return jsonResponse(
      {
        ok: false,
        canPromote: false,
        error: 'Promote locked: Pre-Flight must be 100% GREEN before promoting DEV -> PROD.',
        ...audit,
      },
      409
    );
  }

  const ghToken = process.env.GITHUB_RELEASE_TOKEN || '';
  const ghRepo = process.env.GITHUB_RELEASE_REPO || 'isvitality/ismoringa';
  const baseBranch = body?.base || process.env.GITHUB_PROD_BRANCH || 'main';
  const headBranch = body?.head || process.env.GITHUB_DEV_BRANCH || 'dev';

  if (!ghToken) {
    return jsonResponse(
      {
        ok: false,
        error: 'GITHUB_RELEASE_TOKEN is not configured in Netlify environment variables.',
        ...audit,
      },
      503
    );
  }

  try {
    const mergeRes = await fetch(`https://api.github.com/repos/${ghRepo}/merges`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'User-Agent': 'ismoringa-staging-release-gate',
      },
      body: JSON.stringify({
        base: baseBranch,
        head: headBranch,
        commit_message: `chore(release): promote ${headBranch} -> ${baseBranch} (11-Pillar Pre-Flight 100% GREEN)`,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!mergeRes.ok && mergeRes.status !== 204) {
      const errTxt = await mergeRes.text();
      return jsonResponse(
        {
          ok: false,
          error: `GitHub Merge failed (${mergeRes.status}): ${errTxt.slice(0, 220)}`,
        },
        mergeRes.status === 409 ? 409 : 502
      );
    }

    const mergeData = mergeRes.status === 204 ? { message: 'Already up-to-date' } : await mergeRes.json();
    const { record, logs } = await appendAuditLog({
      layer: 'Layer 3 (DEV -> PROD Promote)',
      trigger: 'promote',
      actor: auth.email,
      status: 'PROMOTED',
      score: 100,
      passCount: audit.passCount,
      pendingCount: audit.pendingCount,
      failCount: 0,
      latencyMs: audit.latencyMs,
      note: `Promoted ${headBranch} -> ${baseBranch}${mergeData?.sha ? ` (${mergeData.sha.slice(0, 7)})` : ''}`,
    });

    return jsonResponse({
      ok: true,
      promoted: true,
      sha: mergeData?.sha || null,
      message: mergeData?.message || `Promoted ${headBranch} -> ${baseBranch}`,
      record,
      logs,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err?.message || 'GitHub promote request failed.' }, 500);
  }
};
