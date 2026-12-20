#!/usr/bin/env node
/**
 * Aha Learning Inc. — Programmatic Release-Gate Enforcer (HARD STOP GATES H1–H4)
 *
 * Reads all 4 release-gate manifests (H1, H2, H3, H4), the authoritative D-*
 * decision register, and the counsel-locked legal slot registry to enforce strict
 * human governance before production deployment or DNS cutover.
 *
 * Usage:
 *   node check-release-gates.mjs                  # Production CI gate (exits 1 if ANY gate is locked)
 *   node check-release-gates.mjs --expect-blocked # Staging AC-5 verification (exits 0 iff H1/H2/H4 block prod AND H3 staging is 100% PASS)
 *   node check-release-gates.mjs --json           # Machine-readable JSON output
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const M1_DIR = path.resolve(__dirname, '../..');

const PATHS = {
  h1: path.join(M1_DIR, 'gates/h1-counsel-signoff.json'),
  h2: path.join(M1_DIR, 'gates/h2-financial-binding.json'),
  h3: path.join(M1_DIR, 'gates/h3-sentinel-evidence.json'),
  h4: path.join(M1_DIR, 'gates/h4-dns-cutover.json'),
  decisions: path.join(M1_DIR, 'decisions/decision-register.json'),
  counselSlots: path.join(M1_DIR, 'site/legal/counsel-slots.json'),
};

function loadJson(filePath, label) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing mandatory governance file (${label}): ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function evaluateH1(h1, counselSlots) {
  const reasons = [];
  const validStatuses = new Set(['APPROVED', 'APPROVED_BY_COUNSEL']);
  if (!validStatuses.has(h1.status)) {
    reasons.push(`status is "${h1.status}" (requires APPROVED_BY_COUNSEL / APPROVED)`);
  }
  if (h1.blocks_production_deploy !== false) {
    reasons.push('blocks_production_deploy is true');
  }

  const rs = h1.required_signoffs || {};
  for (const key of ['D-LEGAL-001', 'D-LEGAL-002', 'D-LEGAL-003']) {
    if (!rs[key] || rs[key].status !== 'APPROVED') {
      reasons.push(`required_signoffs.${key} is "${rs[key]?.status || 'MISSING'}"`);
    }
  }
  if (!rs['D-LEGAL-002']?.selected_option) {
    reasons.push('D-LEGAL-002 selected_option not yet chosen by External Counsel');
  }
  if (!Number.isInteger(rs['D-LEGAL-003']?.recording_retention_ttl_days)) {
    reasons.push('D-LEGAL-003 numeric recording_retention_ttl_days not yet finalized by Counsel');
  }

  const vendorSignoff = rs.vendor_312_8c_dispatched || {};
  if (!['DISPATCHED', 'APPROVED', 'VERIFIED'].includes(vendorSignoff.status)) {
    reasons.push(`vendor_312_8c_dispatched status is "${vendorSignoff.status || 'MISSING'}"`);
  }
  const vendors = vendorSignoff.vendors || {};
  const undispatched = Object.entries(vendors)
    .filter(([, v]) => !v || v.dispatched !== true)
    .map(([k]) => k);
  if (undispatched.length > 0) {
    reasons.push(`16 C.F.R. § 312.8(c) outreach pending dispatch for: ${undispatched.join(', ')}`);
  }

  const rec = h1.counsel_signoff_record || {};
  if (!rec.attorney_full_name || !rec.bar_license_number || !rec.signed_memo_sha256 || !rec.approved_at) {
    reasons.push('counsel_signoff_record missing attorney credentials, memo SHA-256, or approved_at');
  }

  const lockedSlots = Object.entries(counselSlots.slots || {})
    .filter(([, s]) => s.status !== 'APPROVED_BY_COUNSEL' || !s.approved_text_en)
    .map(([k]) => k);
  if (lockedSlots.length > 0) {
    reasons.push(`${lockedSlots.length} counsel-locked legal slot(s) still pending in site/legal/counsel-slots.json`);
  }

  return {
    gate_id: 'H1',
    gate_name: h1.gate_name,
    status: h1.status,
    unlocked: reasons.length === 0,
    reasons,
  };
}

function evaluateH2(h2) {
  const reasons = [];
  const validStatuses = new Set(['VERIFIED', 'APPROVED_BY_OWNER', 'APPROVED']);
  if (!validStatuses.has(h2.status)) {
    reasons.push(`status is "${h2.status}" (requires VERIFIED / APPROVED_BY_OWNER)`);
  }
  if (h2.blocks_production_deploy !== false) {
    reasons.push('blocks_production_deploy is true');
  }

  const verifications = h2.required_verifications || {};
  const pendingVerifications = Object.entries(verifications)
    .filter(([, v]) => !v || !['PASSED', 'VERIFIED', 'APPROVED'].includes(v.status))
    .map(([k, v]) => `${k}=${v?.status || 'MISSING'}`);
  if (pendingVerifications.length > 0) {
    reasons.push(`pending financial verifications: ${pendingVerifications.join(', ')}`);
  }

  const rec = h2.owner_signoff_record || {};
  if (!rec.approved_at || !rec.bank_reconciliation_evidence_path) {
    reasons.push('owner_signoff_record missing $1 live reconciliation evidence or approved_at');
  }

  return {
    gate_id: 'H2',
    gate_name: h2.gate_name,
    status: h2.status,
    unlocked: reasons.length === 0,
    reasons,
  };
}

function evaluateH3(h3) {
  const reasons = [];
  if (h3.staging_sentinel_status !== 'PASS_100_PERCENT') {
    reasons.push(`staging_sentinel_status is "${h3.staging_sentinel_status}" (requires PASS_100_PERCENT)`);
  }
  if (h3.blocks_staging_promotion !== false || h3.blocks_production_deploy !== false) {
    reasons.push('H3 evidence manifest indicates sentinel failure block');
  }

  const m = h3.metrics || {};
  if (m.failed_assertions !== 0) reasons.push(`failed_assertions=${m.failed_assertions}`);
  if ((m.routes_audited || 0) < 16) reasons.push(`routes_audited=${m.routes_audited || 0} (< 16)`);
  if (m.ad_tech_requests_detected !== 0) reasons.push(`ad_tech_requests_detected=${m.ad_tech_requests_detected}`);
  if (m.sawyer_iframes_detected !== 0) reasons.push(`sawyer_iframes_detected=${m.sawyer_iframes_detected}`);
  if (m.inline_scripts_detected !== 0) reasons.push(`inline_scripts_detected=${m.inline_scripts_detected}`);
  if (m.inline_styles_detected !== 0) reasons.push(`inline_styles_detected=${m.inline_styles_detected}`);
  if (m.legal_placeholders_detected !== 0) reasons.push(`legal_placeholders_detected=${m.legal_placeholders_detected}`);
  if (m.forbidden_leaks_detected !== 0) reasons.push(`forbidden_leaks_detected=${m.forbidden_leaks_detected}`);
  if (m.internal_http_errors_detected !== 0) reasons.push(`internal_http_errors_detected=${m.internal_http_errors_detected}`);

  return {
    gate_id: 'H3',
    gate_name: h3.gate_name,
    status: h3.staging_sentinel_status,
    production_post_cutover_status: h3.production_post_cutover_status,
    unlocked: reasons.length === 0,
    reasons,
  };
}

function evaluateH4(h4) {
  const reasons = [];
  if (h4.status !== 'APPROVED_FOR_DNS_CUTOVER') {
    reasons.push(`status is "${h4.status}" (requires APPROVED_FOR_DNS_CUTOVER)`);
  }
  if (h4.blocks_production_deploy !== false) {
    reasons.push('blocks_production_deploy is true');
  }

  const pre = h4.required_preconditions || {};
  const pendingPre = Object.entries(pre)
    .filter(([, v]) => !v || !['VERIFIED', 'PASSED', 'APPROVED'].includes(v.status))
    .map(([k, v]) => `${k}=${v?.status || 'MISSING'}`);
  if (pendingPre.length > 0) {
    reasons.push(`pending DNS cutover preconditions: ${pendingPre.join(', ')}`);
  }

  const rec = h4.owner_signoff_record || {};
  if (!rec.approved_at || !rec.cutover_window_utc) {
    reasons.push('owner_signoff_record missing authorized cutover_window_utc or approved_at');
  }

  return {
    gate_id: 'H4',
    gate_name: h4.gate_name,
    status: h4.status,
    unlocked: reasons.length === 0,
    reasons,
  };
}

function evaluateDecisions(decisionRegister) {
  const openDecisions = [];
  for (const d of decisionRegister.decisions || []) {
    if (d.blocks_production_deploy !== false || String(d.status || '').startsWith('PENDING')) {
      openDecisions.push({
        decision_id: d.decision_id,
        gate_id: d.gate_id,
        status: d.status,
        authority: d.authority,
      });
    }
  }
  return openDecisions;
}

const cliArgs = new Set(process.argv.slice(2));
const expectBlocked = cliArgs.has('--expect-blocked');
const jsonMode = cliArgs.has('--json');

const h1 = loadJson(PATHS.h1, 'H1');
const h2 = loadJson(PATHS.h2, 'H2');
const h3 = loadJson(PATHS.h3, 'H3');
const h4 = loadJson(PATHS.h4, 'H4');
const decisions = loadJson(PATHS.decisions, 'decision-register');
const counselSlots = loadJson(PATHS.counselSlots, 'counsel-slots');

const gateResults = {
  H1: evaluateH1(h1, counselSlots),
  H2: evaluateH2(h2),
  H3: evaluateH3(h3),
  H4: evaluateH4(h4),
};

const openDecisions = evaluateDecisions(decisions);
const openGateIds = Object.values(gateResults)
  .filter((g) => !g.unlocked)
  .map((g) => g.gate_id);

const productionDeployAllowed = openGateIds.length === 0 && openDecisions.length === 0;

const report = {
  mode: expectBlocked ? 'EXPECT_BLOCKED_STAGING_VERIFICATION' : 'PRODUCTION_RELEASE_GATE_ENFORCEMENT',
  production_deploy_allowed: productionDeployAllowed,
  open_human_gates: openGateIds,
  open_decisions: openDecisions,
  gates: gateResults,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log('========================================================================');
  console.log(' Aha Learning Inc. — HARD STOP GATE Release Enforcer (H1–H4)');
  console.log('========================================================================');
  for (const g of Object.values(gateResults)) {
    const label = g.unlocked ? 'UNLOCKED / PASS' : 'BLOCKED';
    console.log(`[${label}] ${g.gate_id}: ${g.status}`);
    for (const r of g.reasons) {
      console.log(`           - ${r}`);
    }
  }
  console.log('------------------------------------------------------------------------');
  console.log(`Open D-* Contracts (${openDecisions.length}): ${openDecisions.map((d) => `${d.decision_id}(${d.gate_id}:${d.status})`).join(', ') || 'NONE'}`);
  console.log(`Production Deploy Decision : ${productionDeployAllowed ? 'ALLOWED' : 'HARD BLOCKED'}`);
}

if (expectBlocked) {
  const blockerValid =
    !productionDeployAllowed &&
    !gateResults.H1.unlocked &&
    !gateResults.H2.unlocked &&
    gateResults.H3.unlocked &&
    !gateResults.H4.unlocked;

  if (blockerValid) {
    if (!jsonMode) {
      console.log('------------------------------------------------------------------------');
      console.log('[OK] --expect-blocked VERIFIED: H3 Staging Sentinel is 100% PASS while production deploy is safely BLOCKED by open human gates H1, H2, and H4.');
    }
    process.exit(0);
  } else {
    console.error('[FAIL] --expect-blocked invariant violated! Expected H3=PASS and H1/H2/H4=BLOCKED.');
    process.exit(1);
  }
} else {
  if (productionDeployAllowed) {
    if (!jsonMode) {
      console.log('[OK] All HARD STOP GATES (H1–H4) and D-* contracts verified. Production deploy unlocked.');
    }
    process.exit(0);
  } else {
    if (!jsonMode) {
      console.error(`[BLOCKED] Production deploy HALTED. Open human gates: ${openGateIds.join(', ')}.`);
    }
    process.exit(1);
  }
}
