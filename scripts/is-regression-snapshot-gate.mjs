#!/usr/bin/env node
// scripts/is-regression-snapshot-gate.mjs
// I.S. Ecosystem — Ironclad Secret-Sauce & IP Secrecy Pre-Push Regression Gate
// Fails the build (exit 1) if any banned internal vendor/architecture term,
// robotic window.speechSynthesis call, or autoplay Supabase video leaks onto customer-facing pages.

import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = process.cwd();

const BANNED_SUBSTRINGS = [
  'blender',
  'meshy',
  '.glb',
  'draco',
  'webgl',
  'three.js',
  'rigging',
  'supabase',
  'postgres',
  'drizzle',
  'next.js',
  'netlify',
  'cloudflare workers',
  'cloud run',
  'openrouter',
  'gemini',
  'chirp3-hd',
  'minimax',
  'elevenlabs',
  'printify',
  'tapstitch',
  'dropship',
  'gohighlevel',
  'postiz',
  'zernio',
  'telnyx',
  'resend',
  'whop',
  'stripe api',
  '2035',
  '2040',
  'stage a/b',
  'l.i. quantum fusion',
  'opportunity hunter',
  'gate 10',
  'focus-group refined',
  'raw draft',
  'buyer focus group',
  '3d anamorphic',
];

const BANNED_WORD_REGEX = /\b(ghl|pod|llm|rag|gpt|nla)\b/gi;

const CUSTOMER_HTML_FILES = [
  'index.html',
  'shop.html',
  'app.html',
  'contact.html',
  'login.html',
];

let failures = 0;

function stripHtmlToVisibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

function checkText(label, text) {
  const lower = text.toLowerCase();
  const hits = [];
  for (const term of BANNED_SUBSTRINGS) {
    if (lower.includes(term)) hits.push(term);
  }
  const wordMatches = text.match(BANNED_WORD_REGEX);
  if (wordMatches) {
    for (const m of wordMatches) hits.push(m.toUpperCase());
  }
  const uniqueHits = [...new Set(hits)];
  if (uniqueHits.length > 0) {
    console.error(`[IP_SECRECY_FAIL] ${label}: leaked banned terms -> ${uniqueHits.join(', ')}`);
    failures++;
  } else {
    console.log(`[PASS] ${label}: 0 IP secrecy leaks`);
  }
}

// 1. Check visible customer-facing HTML pages + zero autoplay video
for (const rel of CUSTOMER_HTML_FILES) {
  const full = path.join(REPO_ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const html = fs.readFileSync(full, 'utf8');
  checkText(rel, stripHtmlToVisibleText(html));
  if (/<video[^>]*\bautoplay\b/i.test(html)) {
    console.error(`[EGRESS_FAIL] ${rel}: <video autoplay> detected (must use preload="none" + poster)`);
    failures++;
  }
}

// 2. Check customer-facing Reality Engine copy
const realityPath = path.join(REPO_ROOT, 'js', 'ismoringa-reality-engine.js');
if (fs.existsSync(realityPath)) {
  const src = fs.readFileSync(realityPath, 'utf8');
  const quotedStrings = (src.match(/'[^']*'/g) || []).join(' ');
  checkText('js/ismoringa-reality-engine.js (customer copy)', quotedStrings);
}

// 3. Check 3D Living Companion for banned robotic voice (window.speechSynthesis)
const compPath = path.join(REPO_ROOT, 'js', 'moringa-living-companion.js');
if (fs.existsSync(compPath)) {
  const src = fs.readFileSync(compPath, 'utf8');
  if (/speechSynthesis/i.test(src)) {
    console.error('[VOICE_FAIL] js/moringa-living-companion.js: window.speechSynthesis is BANNED!');
    failures++;
  } else {
    console.log('[PASS] js/moringa-living-companion.js: 0 robotic speechSynthesis calls');
  }
}

if (failures > 0) {
  console.error(`\n❌ I.S. Regression Snapshot Gate FAILED with ${failures} violation(s).`);
  process.exit(1);
}
console.log('\n✅ I.S. Regression Snapshot Gate PASSED (0 IP secrecy leaks, 0 robotic voice, 0 autoplay egress).');
