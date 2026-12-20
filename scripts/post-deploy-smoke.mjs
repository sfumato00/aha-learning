#!/usr/bin/env node
/**
 * Aha Learning Inc. — Zero-Dependency Post-Deploy Live Smoke Verifier
 *
 * Verifies live Cloudflare Workers deployments (PR Previews, Staging, Production):
 *   1. Initial `/` probe with bounded retry/backoff (tolerates edge propagation)
 *   2. Strict NJDPA/COPPA zero-ad-tech security headers on `/` and Zeffy CSP on `/donate`
 *   3. Worker `/api/health` JSON contract (`ok: true`, `service: "aha-learning"`)
 *   4. All core public routes return HTTP 200
 *   5. Legacy `/payment-new` returns HTTP 301 -> `/payment`
 *   6. `POST /api/receipt` accepts valid Zelle payload, maps `02-OnlineMathEng`,
 *      and neutralizes CSV formula injection (`=HYPERLINK(...)`, `+ZELLE-SMOKE-01`)
 *   7. `POST /api/receipt` blocks prohibited WeChat RMB charitable donation (HTTP 400)
 *   8. `/functions/api/receipt.js` returns HTTP 404 (source never exposed statically)
 *
 * Usage:
 *   node scripts/post-deploy-smoke.mjs https://aha-learning.ahalearning-inc.workers.dev
 *   BASE_URL=https://pr-1-aha-learning.ahalearning-inc.workers.dev node scripts/post-deploy-smoke.mjs
 *   node scripts/post-deploy-smoke.mjs http://127.0.0.1:8788 --skip-health   # local emulator only
 */

const CORE_ROUTES = [
  '/about',
  '/programs',
  '/register',
  '/brighter-bee-register',
  '/payment',
  '/learning-peers',
  '/agreements',
  '/privacy-policy',
  '/terms',
];

const INITIAL_PROBE_MAX_RETRIES = 6;
const INITIAL_PROBE_RETRY_DELAY_MS = 3_000;
const REQUEST_TIMEOUT_MS = 15_000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizePath(pathname) {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

function parseArgs(argv) {
  let rawBaseUrl = '';
  let skipHealth = false;

  for (const arg of argv) {
    if (arg === '--skip-health') {
      skipHealth = true;
    } else if (arg === '-h' || arg === '--help') {
      console.log(
        'Usage: node scripts/post-deploy-smoke.mjs <base-url> [--skip-health]\n' +
          '  <base-url>     Target origin (or set BASE_URL env var)\n' +
          '  --skip-health  Skip /api/health (only for local static staging emulator)'
      );
      process.exit(0);
    } else if (!arg.startsWith('-') && !rawBaseUrl) {
      rawBaseUrl = arg;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  rawBaseUrl = (rawBaseUrl || process.env.BASE_URL || '').trim();
  if (!rawBaseUrl) {
    throw new Error('Missing target base URL. Pass as argv[2] or set BASE_URL.');
  }

  let parsed;
  try {
    parsed = new URL(rawBaseUrl);
  } catch {
    throw new Error(`Invalid target base URL: "${rawBaseUrl}"`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol "${parsed.protocol}"; expected http: or https:.`);
  }

  return {
    baseUrl: parsed.origin + parsed.pathname.replace(/\/+$/, ''),
    skipHealth,
  };
}

async function fetchWithTimeout(url, init = {}) {
  return fetch(url, {
    ...init,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function probeHomeWithRetry(baseUrl) {
  let lastError = null;
  let lastStatus = null;

  for (let attempt = 0; attempt <= INITIAL_PROBE_MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetchWithTimeout(`${baseUrl}/`, { redirect: 'manual' });
      lastStatus = res.status;
      if (res.status === 200) {
        return { res, attempts: attempt + 1 };
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastError = err;
    }

    if (attempt < INITIAL_PROBE_MAX_RETRIES) {
      const reason = lastError instanceof Error ? lastError.message : String(lastError);
      console.log(
        `[WAIT] Initial / probe attempt ${attempt + 1}/${INITIAL_PROBE_MAX_RETRIES + 1} failed (${reason}); retrying in ${INITIAL_PROBE_RETRY_DELAY_MS / 1000}s...`
      );
      await sleep(INITIAL_PROBE_RETRY_DELAY_MS);
    }
  }

  const reason = lastError instanceof Error ? lastError.message : `HTTP ${lastStatus}`;
  throw new Error(
    `Initial / probe failed after ${INITIAL_PROBE_MAX_RETRIES + 1} attempts: ${reason}`
  );
}

async function main() {
  const { baseUrl, skipHealth } = parseArgs(process.argv.slice(2));

  console.log('========================================================================');
  console.log(' Aha Learning Inc. — Post-Deploy Live Smoke Verification');
  console.log('========================================================================');
  console.log(`Target URL : ${baseUrl}`);
  if (skipHealth) {
    console.log('Mode       : Local staging emulator (--skip-health enabled)');
  }
  console.log('------------------------------------------------------------------------');

  let passed = 0;
  let failed = 0;

  function check(label, condition, detail = '') {
    if (condition) {
      passed += 1;
      console.log(`[PASS] ${label}`);
    } else {
      failed += 1;
      console.error(`[FAIL] ${label}${detail ? ` — ${detail}` : ''}`);
    }
  }

  // 1. Initial / probe with bounded retry/backoff + strict security headers
  let homeRes;
  try {
    const probe = await probeHomeWithRetry(baseUrl);
    homeRes = probe.res;
    check(
      `GET / -> HTTP 200 (attempt ${probe.attempts}/${INITIAL_PROBE_MAX_RETRIES + 1})`,
      homeRes.status === 200
    );
  } catch (err) {
    check('GET / -> HTTP 200', false, err instanceof Error ? err.message : String(err));
  }

  if (homeRes) {
    const homeCsp = homeRes.headers.get('content-security-policy') || '';
    const hsts = homeRes.headers.get('strict-transport-security') || '';
    const xcto = homeRes.headers.get('x-content-type-options') || '';
    const xfo = homeRes.headers.get('x-frame-options') || '';
    const refPolicy = homeRes.headers.get('referrer-policy') || '';
    const permPolicy = homeRes.headers.get('permissions-policy') || '';

    check(
      "GET / CSP contains script-src 'self' and frame-src 'none'",
      homeCsp.includes("script-src 'self'") && homeCsp.includes("frame-src 'none'"),
      `got "${homeCsp}"`
    );
    check(
      'GET / Strict-Transport-Security contains max-age=31536000',
      hsts.includes('max-age=31536000'),
      `got "${hsts}"`
    );
    check('GET / X-Content-Type-Options is nosniff', xcto === 'nosniff', `got "${xcto}"`);
    check('GET / X-Frame-Options is DENY', xfo === 'DENY', `got "${xfo}"`);
    check(
      'GET / Referrer-Policy is strict-origin-when-cross-origin',
      refPolicy === 'strict-origin-when-cross-origin',
      `got "${refPolicy}"`
    );
    check(
      'GET / Permissions-Policy contains browsing-topics=()',
      permPolicy.includes('browsing-topics=()'),
      `got "${permPolicy}"`
    );
  }

  // 2. /donate HTTP 200 + scoped Zeffy CSP
  try {
    const donateRes = await fetchWithTimeout(`${baseUrl}/donate`, { redirect: 'manual' });
    const donateCsp = donateRes.headers.get('content-security-policy') || '';
    check('GET /donate -> HTTP 200', donateRes.status === 200, `got HTTP ${donateRes.status}`);
    check(
      "GET /donate CSP contains script-src 'self' and Zeffy frame-src",
      donateCsp.includes("script-src 'self'") &&
        donateCsp.includes('frame-src https://www.zeffy.com https://zeffy.com'),
      `got "${donateCsp}"`
    );
  } catch (err) {
    check('GET /donate -> HTTP 200 & Zeffy CSP', false, err instanceof Error ? err.message : String(err));
  }

  // 3. /api/health JSON contract (strict on live Workers; opt-in --skip-health for local emulator)
  if (!skipHealth) {
    try {
      const healthRes = await fetchWithTimeout(`${baseUrl}/api/health`, { redirect: 'manual' });
      let healthBody = null;
      try {
        healthBody = await healthRes.json();
      } catch {
        healthBody = null;
      }
      check(
        'GET /api/health -> HTTP 200 with ok=true & service=aha-learning',
        healthRes.status === 200 &&
          healthBody !== null &&
          healthBody.ok === true &&
          healthBody.service === 'aha-learning',
        `status=${healthRes.status}, body=${JSON.stringify(healthBody)}`
      );
    } catch (err) {
      check('GET /api/health -> HTTP 200', false, err instanceof Error ? err.message : String(err));
    }
  } else {
    console.log('[SKIP] GET /api/health (--skip-health set for local static emulator)');
  }

  // 4. Core public routes return HTTP 200
  for (const route of CORE_ROUTES) {
    try {
      const res = await fetchWithTimeout(`${baseUrl}${route}`, { redirect: 'manual' });
      check(`GET ${route} -> HTTP 200`, res.status === 200, `got HTTP ${res.status}`);
    } catch (err) {
      check(`GET ${route} -> HTTP 200`, false, err instanceof Error ? err.message : String(err));
    }
  }

  // 5. Legacy /payment-new returns HTTP 301 -> /payment
  try {
    const redirRes = await fetchWithTimeout(`${baseUrl}/payment-new`, { redirect: 'manual' });
    const rawLocation = redirRes.headers.get('location') || '';
    let resolvedPath = '';
    if (rawLocation) {
      try {
        resolvedPath = normalizePath(new URL(rawLocation, baseUrl).pathname);
      } catch {
        resolvedPath = normalizePath(rawLocation);
      }
    }
    check(
      'GET /payment-new -> HTTP 301 resolving to /payment',
      redirRes.status === 301 && resolvedPath === '/payment',
      `status=${redirRes.status}, location="${rawLocation}" (resolved="${resolvedPath}")`
    );
  } catch (err) {
    check('GET /payment-new -> HTTP 301 -> /payment', false, err instanceof Error ? err.message : String(err));
  }

  // 6. POST /api/receipt valid Zelle payload + CSV formula-injection neutralization
  try {
    const validRes = await fetchWithTimeout(`${baseUrl}/api/receipt`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: '=HYPERLINK("https://evil.invalid","Click")',
        studentName: 'Smoke Student',
        program: '02-OnlineMathEng',
        term: '2027 Spring',
        amount: 3036,
        currency: 'USD',
        paymentRail: 'Zelle',
        referenceNumber: '+ZELLE-SMOKE-01',
        contactEmail: 'smoke-test@example.org',
      }),
    });
    let validBody = null;
    try {
      validBody = await validRes.json();
    } catch {
      validBody = null;
    }
    const parentSanitized =
      typeof validBody?.ledger_record?.parent_name === 'string' &&
      validBody.ledger_record.parent_name.startsWith("'=HYPERLINK");
    const refSanitized =
      typeof validBody?.ledger_record?.reference_number === 'string' &&
      validBody.ledger_record.reference_number.startsWith("'+ZELLE-SMOKE-01");

    check(
      "POST /api/receipt valid Zelle -> HTTP 201, ok=true, qb_class=02-OnlineMathEng, sanitized leading '",
      validRes.status === 201 &&
        validBody?.ok === true &&
        validBody?.ledger_record?.qb_class === '02-OnlineMathEng' &&
        parentSanitized &&
        refSanitized,
      `status=${validRes.status}, ok=${validBody?.ok}, qb_class=${validBody?.ledger_record?.qb_class}, parent_name=${JSON.stringify(validBody?.ledger_record?.parent_name)}, reference_number=${JSON.stringify(validBody?.ledger_record?.reference_number)}`
    );
  } catch (err) {
    check('POST /api/receipt valid Zelle + sanitization', false, err instanceof Error ? err.message : String(err));
  }

  // 7. POST /api/receipt blocks prohibited WeChat RMB charitable donation
  try {
    const blockedRes = await fetchWithTimeout(`${baseUrl}/api/receipt`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: 'Smoke Donor',
        studentName: 'General Fund',
        program: '05-UnrestrictedDonations',
        term: '2027 Spring',
        amount: 500,
        currency: 'RMB',
        paymentRail: 'WeChat_RMB',
        referenceNumber: 'WX-SMOKE-BLOCK-01',
        contactEmail: 'donor-smoke@example.org',
      }),
    });
    let blockedBody = null;
    try {
      blockedBody = await blockedRes.json();
    } catch {
      blockedBody = null;
    }
    check(
      'POST /api/receipt prohibited WeChat RMB donation -> HTTP 400 (ok=false)',
      blockedRes.status === 400 && blockedBody?.ok === false,
      `status=${blockedRes.status}, body=${JSON.stringify(blockedBody)}`
    );
  } catch (err) {
    check('POST /api/receipt prohibited WeChat RMB donation -> HTTP 400', false, err instanceof Error ? err.message : String(err));
  }

  // 8. /functions/api/receipt.js must never be served statically (HTTP 404)
  try {
    const fnRes = await fetchWithTimeout(`${baseUrl}/functions/api/receipt.js`, { redirect: 'manual' });
    check(
      'GET /functions/api/receipt.js -> HTTP 404 (Worker source not exposed)',
      fnRes.status === 404,
      `got HTTP ${fnRes.status}`
    );
  } catch (err) {
    check('GET /functions/api/receipt.js -> HTTP 404', false, err instanceof Error ? err.message : String(err));
  }

  console.log('------------------------------------------------------------------------');
  console.log(`Summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`[ERROR] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
