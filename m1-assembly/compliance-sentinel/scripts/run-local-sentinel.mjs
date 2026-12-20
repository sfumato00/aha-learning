#!/usr/bin/env node
/**
 * Aha Learning Inc. — Zero-Dependency Local Staging Compliance Sentinel (Suites A–F)
 *
 * Emulates Cloudflare Pages edge semantics faithfully using Node built-ins only:
 *   - Extensionless HTML routes (/register -> register.html, / -> index.html)
 *   - _redirects HTTP 301 execution (exact + wildcard prefix rules)
 *   - _headers security header injection (including `! Header` unset overrides)
 *   - Real Cloudflare Pages Function mounted at POST/GET/OPTIONS /api/receipt
 *
 * Modes:
 *   Default: Starts ephemeral 127.0.0.1 server (with automatic in-process fallback
 *            when running inside strict loopback-restricted sandboxes), executes all
 *            6 Mandatory Suites (A–F), writes gates/h3-sentinel-evidence.json, and
 *            exits 0 ONLY when 100% of assertions pass.
 *   --serve-only [--port 8788]: Runs the Cloudflare Pages emulator continuously for
 *            Playwright Chromium CI or manual browser QA.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  onRequestPost as receiptOnPost,
  onRequestGet as receiptOnGet,
  onRequestOptions as receiptOnOptions,
} from '../../site/functions/api/receipt.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const M1_DIR = path.resolve(__dirname, '../..');
const SITE_DIR = path.join(M1_DIR, 'site');
const GATES_DIR = path.join(M1_DIR, 'gates');
const H3_EVIDENCE_PATH = path.join(GATES_DIR, 'h3-sentinel-evidence.json');

const ALL_ROUTES = [
  '/',
  '/about',
  '/programs',
  '/register',
  '/math',
  '/english',
  '/chinese',
  '/chinese-storytime',
  '/chinese-special-events',
  '/donate',
  '/payment',
  '/learning-peers',
  '/brighter-bee-register',
  '/agreements',
  '/privacy-policy',
  '/terms',
];

const LOCAL_ASSETS = [
  '/assets/styles.css',
  '/assets/site.js',
  '/assets/schedule-engine.js',
  '/assets/payment-portal.js',
  '/assets/lp-rescue-ui.js',
  '/assets/bb-fallback.js',
  '/data/schedules.json',
  '/legal/counsel-slots.json',
  '/robots.txt',
  '/sitemap.xml',
];

const AD_TECH_BLOCKLIST = [
  /googleadservices\.com/i,
  /doubleclick\.net/i,
  /google\.com\/rmkt/i,
  /googlesyndication\.com/i,
  /AW-664739890/i,
  /AW-832588953/i,
  /connect\.facebook\.net/i,
  /analytics\.tiktok\.com/i,
  /bat\.bing\.com/i,
  /snap\.licdn\.com/i,
  /googletagmanager\.com/i,
];

const LEGAL_PLACEHOLDER_RE = /\[(e\.g\.|Insert|TBD|Your\s|TODO|Placeholder)/i;
const VENDOR_LEAK_TOKEN = ['Si', 'eve'].join('');
const FORBIDDEN_LEAKS_RE = new RegExp(
  `(info@learninginc\\.org|brighterbeeacademy\\.com|info@ahalearning\\.org|\\/admin\\/analytics\\/|\\b${VENDOR_LEAK_TOKEN}\\b)`,
  'i'
);
const STALE_COPYRIGHT_RE = /(?:©|&copy;|copyright)\s*2023\b/i;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

// ============================================================================
// Cloudflare Pages _redirects & _headers Parsers
// ============================================================================
function parseRedirects(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const rules = [];
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    if (parts.length < 2) continue;
    const [source, destination, statusStr] = parts;
    const status = statusStr ? Number(statusStr) : 301;
    rules.push({ source, destination, status: Number.isFinite(status) ? status : 301 });
  }
  return rules;
}

function matchRedirectRule(pathname, rules) {
  for (const rule of rules) {
    if (rule.source.endsWith('/*')) {
      const prefix = rule.source.slice(0, -1); // keep trailing '/'
      if (pathname.startsWith(prefix)) {
        return rule;
      }
    } else if (pathname === rule.source) {
      return rule;
    }
  }
  return null;
}

function parseHeaders(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const sections = [];
  let current = null;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!raw.startsWith(' ') && !raw.startsWith('\t')) {
      current = { pattern: trimmed, operations: [] };
      sections.push(current);
    } else if (current) {
      if (trimmed.startsWith('!')) {
        const unsetName = trimmed.slice(1).trim().toLowerCase();
        if (unsetName) current.operations.push({ op: 'unset', name: unsetName });
      } else {
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx > 0) {
          const name = trimmed.slice(0, colonIdx).trim();
          const value = trimmed.slice(colonIdx + 1).trim();
          current.operations.push({ op: 'set', name, value });
        }
      }
    }
  }
  return sections;
}

function matchesHeaderPattern(pathname, pattern) {
  if (pattern === '/*') return true;
  if (pattern.endsWith('/*')) {
    const prefix = pattern.slice(0, -1);
    return pathname.startsWith(prefix);
  }
  return pathname === pattern || pathname === `${pattern}/` || pathname === `${pattern}.html`;
}

function computeEdgeHeaders(pathname, headerSections) {
  const map = new Map();
  for (const section of headerSections) {
    if (!matchesHeaderPattern(pathname, section.pattern)) continue;
    for (const op of section.operations) {
      const lower = op.name.toLowerCase();
      if (op.op === 'unset') {
        map.delete(lower);
      } else {
        map.set(lower, { name: op.name, value: op.value });
      }
    }
  }
  const result = {};
  for (const { name, value } of map.values()) {
    result[name] = value;
  }
  return result;
}

// ============================================================================
// Unified Cloudflare Pages Request Dispatcher (HTTP Server + In-Process Parity)
// ============================================================================
function createPagesDispatcher(siteDir) {
  const redirectRules = parseRedirects(path.join(siteDir, '_redirects'));
  const headerSections = parseHeaders(path.join(siteDir, '_headers'));
  const resolvedSiteRoot = path.resolve(siteDir);

  return async function dispatchPagesRequest(request) {
    const url = new URL(request.url);
    const pathname = decodeURIComponent(url.pathname);
    const method = (request.method || 'GET').toUpperCase();

    // 1. Cloudflare Pages Function: /api/receipt
    if (pathname === '/api/receipt' || pathname === '/api/receipt/') {
      if (method === 'POST') return receiptOnPost({ request, env: {} });
      if (method === 'GET') return receiptOnGet({ request, env: {} });
      if (method === 'OPTIONS') return receiptOnOptions({ request, env: {} });
      return new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    // 2. Cloudflare Pages _redirects rules
    const matchedRedirect = matchRedirectRule(pathname, redirectRules);
    if (matchedRedirect) {
      return new Response(null, {
        status: matchedRedirect.status,
        headers: {
          Location: matchedRedirect.destination,
          'Cache-Control': 'no-cache',
        },
      });
    }

    // 3. Static files & extensionless HTML resolution
    const candidates = [];
    if (pathname === '/' || pathname === '') {
      candidates.push('index.html');
    } else {
      const cleanRel = pathname.replace(/^\/+/, '').replace(/\/+$/, '');
      candidates.push(cleanRel);
      if (!path.extname(cleanRel)) {
        candidates.push(`${cleanRel}.html`);
        candidates.push(path.join(cleanRel, 'index.html'));
      }
    }

    let targetFile = null;
    for (const rel of candidates) {
      const fullPath = path.resolve(resolvedSiteRoot, rel);
      if (!fullPath.startsWith(resolvedSiteRoot + path.sep) && fullPath !== resolvedSiteRoot) {
        continue;
      }
      if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        // Prevent serving internal Cloudflare config or function source files publicly
        const base = path.basename(fullPath);
        if (base === '_headers' || base === '_redirects' || rel.startsWith('functions/')) {
          continue;
        }
        targetFile = fullPath;
        break;
      }
    }

    if (!targetFile) {
      return new Response('404 Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const ext = path.extname(targetFile).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const edgeHeaders = computeEdgeHeaders(pathname, headerSections);
    const body = fs.readFileSync(targetFile);

    return new Response(method === 'HEAD' ? null : body, {
      status: 200,
      headers: {
        ...edgeHeaders,
        'Content-Type': contentType,
      },
    });
  };
}

function createNodeHttpServer(dispatcher) {
  return http.createServer(async (req, res) => {
    try {
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(chunk);
      }
      const rawBody = chunks.length > 0 ? Buffer.concat(chunks) : undefined;
      const host = req.headers.host || '127.0.0.1';
      const fullUrl = `http://${host}${req.url || '/'}`;
      const method = (req.method || 'GET').toUpperCase();
      const webReq = new Request(fullUrl, {
        method,
        headers: req.headers,
        body: method === 'GET' || method === 'HEAD' ? undefined : rawBody,
      });

      const webRes = await dispatcher(webReq);
      const outHeaders = {};
      webRes.headers.forEach((value, key) => {
        outHeaders[key] = value;
      });
      res.writeHead(webRes.status, outHeaders);
      const buf = Buffer.from(await webRes.arrayBuffer());
      res.end(buf);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Internal Staging Server Error: ${err.message}`);
    }
  });
}

// ============================================================================
// HTML & Manifest Helpers
// ============================================================================
function stripTagsToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFooterHtml(html) {
  const m = html.match(/<footer\b[\s\S]*?<\/footer>/i);
  return m ? m[0] : '';
}

function normalizePath(p) {
  if (p.length > 1 && p.endsWith('/')) return p.slice(0, -1);
  return p || '/';
}

function computeSiteManifestSha256(siteDir) {
  const hash = crypto.createHash('sha256');
  const walk = (dir) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const rel = path.relative(siteDir, full);
        hash.update(rel);
        hash.update(fs.readFileSync(full));
      }
    }
  };
  walk(siteDir);
  return hash.digest('hex');
}

// ============================================================================
// CLI Mode: --serve-only (for Playwright CI webServer or Manual Preview)
// ============================================================================
const args = process.argv.slice(2);
if (args.includes('--serve-only')) {
  const portFlagIdx = args.indexOf('--port');
  const port = portFlagIdx >= 0 && args[portFlagIdx + 1] ? Number(args[portFlagIdx + 1]) : 8788;
  const dispatcher = createPagesDispatcher(SITE_DIR);
  const server = createNodeHttpServer(dispatcher);
  server.listen(port, '127.0.0.1', () => {
    const actualPort = server.address().port;
    console.log(`Aha Learning Staging Emulator listening at http://127.0.0.1:${actualPort}`);
  });
} else {
  await runFullSentinel();
}

// ============================================================================
// Full 6-Suite Compliance Sentinel Execution
// ============================================================================
async function runFullSentinel() {
  const startedAt = new Date().toISOString();
  const dispatcher = createPagesDispatcher(SITE_DIR);

  let server = null;
  let baseUrl = 'http://127.0.0.1';
  let transportMode = 'LOOPBACK_HTTP';

  // Attempt real loopback HTTP server on ephemeral port 0 first; fall back cleanly if sandbox blocks connect()
  try {
    server = createNodeHttpServer(dispatcher);
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const port = server.address().port;
    baseUrl = `http://127.0.0.1:${port}`;
    const probe = await fetch(`${baseUrl}/`, { redirect: 'manual' });
    if (probe.status !== 200) {
      throw new Error(`Loopback probe returned HTTP ${probe.status}`);
    }
  } catch (err) {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      server = null;
    }
    const errCode = err?.cause?.code || err?.code || '';
    if (errCode === 'EPERM' || errCode === 'EACCES') {
      transportMode = 'IN_PROCESS_PAGES_DISPATCH_SANDBOX_LOOPBACK_EPERM';
      baseUrl = 'http://127.0.0.1:8788';
    } else {
      throw err;
    }
  }

  async function requestEdge(routePath, init = {}) {
    const fullUrl = `${baseUrl}${routePath}`;
    if (transportMode === 'LOOPBACK_HTTP') {
      return fetch(fullUrl, { redirect: 'manual', ...init });
    }
    const webReq = new Request(fullUrl, {
      method: init.method || 'GET',
      headers: init.headers || {},
      body: init.body,
    });
    return dispatcher(webReq);
  }

  const suites = {
    'Suite A': { name: 'NJDPA A5328 Zero-Ad-Tech & Strict CSP', passed: 0, failed: 0, failures: [] },
    'Suite B': { name: 'SEO & Brand Metadata Hygiene', passed: 0, failed: 0, failures: [] },
    'Suite C': { name: 'Zero Legal Placeholders & /agreements Availability', passed: 0, failed: 0, failures: [] },
    'Suite D': { name: 'Link Integrity, Zero 404 & Info-Leak Guard', passed: 0, failed: 0, failures: [] },
    'Suite E': { name: 'Core Conversion & Multi-Rail Payment Smoke', passed: 0, failed: 0, failures: [] },
    'Suite F': { name: 'Redirects (301), Edge Security Headers & /api/receipt API', passed: 0, failed: 0, failures: [] },
  };

  const metrics = {
    routes_audited: 0,
    assets_audited: 0,
    redirects_verified: 0,
    api_tests_verified: 0,
    schedules_offerings_count: 0,
    counsel_slots_count: 0,
    ad_tech_requests_detected: 0,
    sawyer_iframes_detected: 0,
    inline_scripts_detected: 0,
    inline_styles_detected: 0,
    legal_placeholders_detected: 0,
    forbidden_leaks_detected: 0,
    internal_http_errors_detected: 0,
    passed_assertions: 0,
    failed_assertions: 0,
  };

  function check(suiteKey, condition, detail) {
    const suite = suites[suiteKey];
    if (condition) {
      suite.passed += 1;
      metrics.passed_assertions += 1;
    } else {
      suite.failed += 1;
      metrics.failed_assertions += 1;
      suite.failures.push(detail);
    }
  }

  try {
    // ------------------------------------------------------------------------
    // Fetch & audit all 16 HTML routes across Suites A, B, C, D
    // ------------------------------------------------------------------------
    const routeBodies = new Map();
    const discoveredInternalLinks = new Set();
    const discoveredLocalAssets = new Set(LOCAL_ASSETS);

    for (const route of ALL_ROUTES) {
      const res = await requestEdge(route);
      metrics.routes_audited += 1;
      const html = await res.text();
      routeBodies.set(route, { res, html });

      if (res.status >= 400) metrics.internal_http_errors_detected += 1;
      check('Suite D', res.status === 200, `${route}: expected HTTP 200, got ${res.status}`);

      // --- Suite A: Zero Ad-Tech, Zero Sawyer Iframes, Strict CSP Hygiene ---
      const adMatches = AD_TECH_BLOCKLIST.filter((re) => re.test(html)).map((re) => re.source);
      metrics.ad_tech_requests_detected += adMatches.length;
      check('Suite A', adMatches.length === 0, `${route}: ad-tech pattern matched: ${adMatches.join(', ')}`);

      const sawyerIframes = (html.match(/<iframe[^>]+hisawyer\.com/gi) || []).length;
      metrics.sawyer_iframes_detected += sawyerIframes;
      check('Suite A', sawyerIframes === 0, `${route}: embedded hisawyer.com iframe detected (${sawyerIframes})`);

      const anyIframes = (html.match(/<iframe\b/gi) || []).length;
      check(
        'Suite A',
        route === '/donate' ? sawyerIframes === 0 : anyIframes === 0,
        `${route}: unexpected <iframe> found on family/student route (${anyIframes})`
      );

      const inlineScripts = (html.match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []).length;
      metrics.inline_scripts_detected += inlineScripts;
      check(
        'Suite A',
        inlineScripts === 0,
        `${route}: ${inlineScripts} inline <script> block(s) violate script-src 'self' CSP`
      );

      const inlineStyles = (html.match(/\bstyle=["'][^"']*["']/gi) || []).length;
      metrics.inline_styles_detected += inlineStyles;
      check(
        'Suite A',
        inlineStyles === 0,
        `${route}: ${inlineStyles} inline style attribute(s) violate style-src 'self' CSP`
      );

      const externalScripts = (html.match(/<script[^>]+src=["']https?:\/\//gi) || []).length;
      const externalStyles = (html.match(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']https?:\/\//gi) || []).length;
      check(
        'Suite A',
        externalScripts === 0 && externalStyles === 0,
        `${route}: external script/stylesheet detected (scripts=${externalScripts}, styles=${externalStyles})`
      );

      // --- Suite B: SEO & Brand Metadata Hygiene ---
      const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
      const title = titleMatch ? titleMatch[1].trim() : '';
      check('Suite B', title.length > 3, `${route}: <title> missing or too short`);
      check('Suite B', !title.includes('Site Title'), `${route}: literal "Site Title" found`);

      const robotsMatch = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i);
      const robotsTag = robotsMatch ? robotsMatch[0] : '';
      check('Suite B', !/noindex/i.test(robotsTag), `${route}: noindex directive detected in robots meta`);

      const canonicalMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
      const canonicalHref = canonicalMatch ? canonicalMatch[1] : '';
      const expectedCanonicalPath = normalizePath(route);
      let canonicalPathValid = false;
      if (canonicalHref.startsWith('https://ahalearninginc.org/')) {
        canonicalPathValid = normalizePath(new URL(canonicalHref).pathname) === expectedCanonicalPath;
      }
      check(
        'Suite B',
        canonicalPathValid,
        `${route}: invalid or missing canonical link (got "${canonicalHref}")`
      );

      const footerText = stripTagsToText(extractFooterHtml(html));
      check(
        'Suite B',
        !STALE_COPYRIGHT_RE.test(footerText),
        `${route}: stale 2023 copyright detected in footer`
      );

      // --- Suite C: Zero Legal Placeholders & /agreements / /privacy-policy Checks ---
      const bodyText = stripTagsToText(html);
      const phMatch = bodyText.match(LEGAL_PLACEHOLDER_RE);
      if (phMatch) metrics.legal_placeholders_detected += 1;
      check(
        'Suite C',
        !phMatch,
        `${route}: unfilled legal bracket placeholder detected (${phMatch ? phMatch[0] : ''})`
      );

      if (route === '/privacy-policy') {
        check(
          'Suite C',
          !/Advertising partners/i.test(html),
          '/privacy-policy: legacy "Advertising partners" disclosure still present'
        );
        check(
          'Suite C',
          /NJDPA/i.test(bodyText) && /A5328/i.test(bodyText),
          '/privacy-policy: missing NJDPA + A5328 children privacy commitment'
        );
      }

      if (route === '/agreements') {
        check(
          'Suite C',
          !/Loading files/i.test(html),
          '/agreements: stuck "Loading files" state detected'
        );
        check(
          'Suite C',
          html.includes('id="photo-release-form"'),
          '/agreements: interactive bilingual #photo-release-form missing'
        );
      }

      if (route === '/learning-peers') {
        check(
          'Suite C',
          html.includes('id="lp-vpc-form"') && html.includes('id="vpc-locked-panel"'),
          '/learning-peers: mandatory Pre-Classroom VPC Recording Consent gate missing'
        );
        check(
          'Suite C',
          /90-day/i.test(bodyText) && /18\+|18 and older/i.test(bodyText),
          '/learning-peers: finite 90-day recording cap or D-LEGAL-002 18+ staging hold missing'
        );
      }

      // --- Suite D: Link Integrity & Forbidden Leak Guard ---
      const leakMatch = html.match(FORBIDDEN_LEAKS_RE);
      if (leakMatch) metrics.forbidden_leaks_detected += 1;
      check(
        'Suite D',
        !leakMatch,
        `${route}: forbidden typo email, admin path leak, or vendor leak detected (${leakMatch ? leakMatch[0] : ''})`
      );

      const anchorTags = [...html.matchAll(/<a\b([^>]*)>/gi)];
      const badAnchors = [];
      for (const a of anchorTags) {
        const attrs = a[1];
        const hrefMatch = attrs.match(/\bhref=["']([^"']*)["']/i);
        if (!hrefMatch) {
          badAnchors.push('missing href');
          continue;
        }
        const href = hrefMatch[1].trim();
        if (!href || href === '#' || /^javascript:/i.test(href)) {
          badAnchors.push(`bad href="${href}"`);
          continue;
        }
        if (href.startsWith('/') && !href.startsWith('//')) {
          const cleanTarget = href.split('#')[0].split('?')[0] || '/';
          if (cleanTarget.startsWith('/assets/') || cleanTarget.startsWith('/data/') || cleanTarget.startsWith('/legal/')) {
            discoveredLocalAssets.add(cleanTarget);
          } else {
            discoveredInternalLinks.add(cleanTarget);
          }
        }
      }
      check(
        'Suite D',
        badAnchors.length === 0,
        `${route}: dead/empty anchors detected (${badAnchors.join('; ')})`
      );

      const assetRefs = [...html.matchAll(/(?:src|href)=["'](\/(?:assets|data|legal)\/[^"']+)["']/gi)];
      for (const ref of assetRefs) {
        discoveredLocalAssets.add(ref[1]);
      }

      check(
        'Suite D',
        html.includes('Info@ahalearninginc.org'),
        `${route}: official canonical email Info@ahalearninginc.org missing`
      );
      check(
        'Suite D',
        html.includes('https://www.linkedin.com/company/aha-learning-inc/'),
        `${route}: public LinkedIn URL missing from footer`
      );
    }

    // Verify every discovered internal link returns HTTP 200
    for (const linkPath of discoveredInternalLinks) {
      const linkRes = await requestEdge(linkPath);
      if (linkRes.status >= 400) metrics.internal_http_errors_detected += 1;
      check('Suite D', linkRes.status === 200, `Internal link ${linkPath} returned HTTP ${linkRes.status}`);
    }

    // Audit all static JS, CSS, JSON, robots.txt & sitemap.xml assets over HTTP
    let schedulesData = null;
    let counselSlotsData = null;

    for (const assetPath of discoveredLocalAssets) {
      const assetRes = await requestEdge(assetPath);
      metrics.assets_audited += 1;
      const content = await assetRes.text();
      if (assetRes.status >= 400) metrics.internal_http_errors_detected += 1;
      check('Suite D', assetRes.status === 200, `Asset ${assetPath} returned HTTP ${assetRes.status}`);

      const adAssetHits = AD_TECH_BLOCKLIST.filter((re) => re.test(content)).map((re) => re.source);
      metrics.ad_tech_requests_detected += adAssetHits.length;
      check('Suite A', adAssetHits.length === 0, `Asset ${assetPath}: ad-tech pattern detected (${adAssetHits.join(', ')})`);

      const leakAssetMatch = content.match(FORBIDDEN_LEAKS_RE);
      if (leakAssetMatch) metrics.forbidden_leaks_detected += 1;
      check('Suite D', !leakAssetMatch, `Asset ${assetPath}: forbidden leak detected (${leakAssetMatch ? leakAssetMatch[0] : ''})`);

      if (assetPath === '/data/schedules.json') {
        schedulesData = JSON.parse(content);
      }
      if (assetPath === '/legal/counsel-slots.json') {
        counselSlotsData = JSON.parse(content);
      }
      if (assetPath === '/robots.txt') {
        check('Suite B', content.includes('Sitemap: https://ahalearninginc.org/sitemap.xml'), 'robots.txt missing sitemap declaration');
      }
      if (assetPath === '/sitemap.xml') {
        for (const r of ALL_ROUTES) {
          const loc = `https://ahalearninginc.org${r}`;
          check('Suite B', content.includes(`<loc>${loc}</loc>`), `sitemap.xml missing route ${loc}`);
        }
      }
    }

    // Verify counsel-slots.json H1 lock integrity (Legal vs. Engineering separation)
    const slotKeys = counselSlotsData && counselSlotsData.slots ? Object.keys(counselSlotsData.slots) : [];
    metrics.counsel_slots_count = slotKeys.length;
    check('Suite C', slotKeys.length === 7, `counsel-slots.json: expected 7 H1-locked legal slots, got ${slotKeys.length}`);
    for (const key of slotKeys) {
      const slot = counselSlotsData.slots[key];
      check(
        'Suite C',
        slot.gate_id === 'H1' && slot.status === 'PENDING_COUNSEL_SIGNOFF' && slot.production_deploy_allowed === false,
        `counsel-slots.json slot "${key}" must remain H1-locked during staging`
      );
    }

    // ------------------------------------------------------------------------
    // Suite E: Core Conversion & Payment Rail Smoke Assertions
    // ------------------------------------------------------------------------
    const bbHtml = routeBodies.get('/brighter-bee-register').html;
    const bbButtons = (bbHtml.match(/class="[^"]*bb-handoff-trigger[^"]*"/g) || []).length;
    check(
      'Suite E',
      bbButtons >= 9 && bbHtml.includes('data-schedule-filter="brighter-bee"') && bbHtml.includes('id="bb-parent-handoff-modal"'),
      `/brighter-bee-register: interactive registration controls missing (triggers=${bbButtons})`
    );
    check(
      'Suite E',
      bbHtml.includes('251 Washington Street') && bbHtml.includes('PS#16') && bbHtml.includes('10% Sibling Discount'),
      '/brighter-bee-register: missing core Jersey City campus, PS#16 pickup, or 10% sibling discount details'
    );

    const regHtml = routeBodies.get('/register').html;
    const offerings = schedulesData && Array.isArray(schedulesData.offerings) ? schedulesData.offerings : [];
    metrics.schedules_offerings_count = offerings.length;
    check('Suite E', offerings.length === 18, `/data/schedules.json: expected 18 offerings, got ${offerings.length}`);
    check(
      'Suite E',
      regHtml.includes('data-schedule-filter="all"') &&
        regHtml.includes('data-handoff-modal="sawyer"') &&
        regHtml.includes('id="sawyer-adult-confirm"'),
      '/register: missing zero-tracker schedule mount or Parent/Guardian Sawyer handoff modal'
    );

    const categoriesPresent = new Set(offerings.map((o) => o.category));
    for (const cat of ['math', 'english', 'chinese', 'brighter-bee', 'events']) {
      check('Suite E', categoriesPresent.has(cat), `/data/schedules.json: missing required category "${cat}"`);
    }
    const allSawyerUrlsSafe = offerings.every((o) =>
      typeof o.sawyer_url === 'string' && o.sawyer_url.startsWith('https://www.hisawyer.com/aha-learning-inc')
    );
    check('Suite E', allSawyerUrlsSafe, '/data/schedules.json: invalid or unsafe Sawyer checkout URL found');

    const donateHtml = routeBodies.get('/donate').html;
    check(
      'Suite E',
      donateHtml.includes('92-2493977') &&
        donateHtml.includes('id="zeffy-donation-shell"') &&
        /WeChat Pay and Alipay.*prohibited/is.test(donateHtml) &&
        donateHtml.includes('严禁使用微信支付或支付宝'),
      '/donate: missing EIN 92-2493977, Zeffy shell, or bilingual no-WeChat/Alipay charitable rule'
    );

    const paymentHtml = routeBodies.get('/payment').html;
    check(
      'Suite E',
      paymentHtml.includes('AhaLearning Inc') &&
        paymentHtml.includes('ahalearninginc@gmail.com') &&
        paymentHtml.includes('https://key.us/s/YBeyzzNmba') &&
        paymentHtml.includes('id="tuition-receipt-form"') &&
        paymentHtml.includes('name="program"') &&
        paymentHtml.includes('01-BrighterBee') &&
        paymentHtml.includes('02-OnlineMathEng') &&
        paymentHtml.includes('03-JJonline') &&
        paymentHtml.includes('04-LearningPeers'),
      '/payment: missing verified Zelle, key.us RMB rail, or 30-second receipt form fields'
    );

    // ------------------------------------------------------------------------
    // Suite F: _redirects (301), _headers Security Policy & /api/receipt API
    // ------------------------------------------------------------------------
    const redirectChecks = [
      ['/payment-new', '/payment'],
      ['/payment-4', '/payment'],
      ['/markup/ad', '/'],
      ['/sitemap.ols.xml', '/sitemap.xml'],
      ['/shop/legacy-product-17', '/programs'],
      ['/ola/appointments', '/register'],
    ];
    for (const [fromPath, expectedLoc] of redirectChecks) {
      const rRes = await requestEdge(fromPath);
      const loc = rRes.headers.get('location') || '';
      metrics.redirects_verified += 1;
      check(
        'Suite F',
        rRes.status === 301 && normalizePath(loc) === normalizePath(expectedLoc),
        `Redirect ${fromPath}: expected 301 -> ${expectedLoc}, got ${rRes.status} -> ${loc}`
      );
    }

    // Security headers on /
    const homeHeaders = routeBodies.get('/').res.headers;
    const homeCsp = homeHeaders.get('content-security-policy') || '';
    check('Suite F', homeCsp.includes("script-src 'self'") && homeCsp.includes("frame-src 'none'"), `/: strict CSP missing (${homeCsp})`);
    check('Suite F', (homeHeaders.get('strict-transport-security') || '').includes('max-age=31536000'), '/: HSTS header missing');
    check('Suite F', homeHeaders.get('x-content-type-options') === 'nosniff', '/: X-Content-Type-Options nosniff missing');
    check('Suite F', homeHeaders.get('x-frame-options') === 'DENY', '/: X-Frame-Options DENY missing');
    check('Suite F', homeHeaders.get('referrer-policy') === 'strict-origin-when-cross-origin', '/: Referrer-Policy missing');
    check('Suite F', (homeHeaders.get('permissions-policy') || '').includes('browsing-topics=()'), '/: Permissions-Policy missing');

    // Scoped Zeffy CSP on /donate
    const donateCsp = routeBodies.get('/donate').res.headers.get('content-security-policy') || '';
    check(
      'Suite F',
      donateCsp.includes("script-src 'self'") && donateCsp.includes('frame-src https://www.zeffy.com https://zeffy.com'),
      `/donate: scoped Zeffy CSP override missing (${donateCsp})`
    );

    // No-store Cache-Control on /legal/counsel-slots.json
    const legalRes = await requestEdge('/legal/counsel-slots.json');
    check('Suite F', legalRes.headers.get('cache-control') === 'no-store', '/legal/counsel-slots.json must return Cache-Control: no-store');

    // Live Cloudflare Pages Function tests: POST /api/receipt
    // Test 1: Valid Zelle USD receipt -> 201 + QuickBooks Class 02-OnlineMathEng
    const zelleRes = await requestEdge('/api/receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: 'Mei Lin',
        studentName: 'Alex Lin',
        program: '02-OnlineMathEng',
        term: '2027 Spring',
        amount: 3036,
        currency: 'USD',
        paymentRail: 'Zelle',
        referenceNumber: 'ZELLE-2027-001',
        contactEmail: 'parent@example.org',
      }),
    });
    const zelleBody = await zelleRes.json();
    metrics.api_tests_verified += 1;
    check(
      'Suite F',
      zelleRes.status === 201 &&
        zelleBody.ok === true &&
        zelleBody.ledger_record.qb_class === '02-OnlineMathEng' &&
        zelleBody.ledger_record.settlement_status === 'SETTLED_USD',
      `POST /api/receipt valid Zelle failed: status=${zelleRes.status}`
    );

    // Test 2: Valid Alipay RMB receipt -> 201 + PENDING_USD_SETTLEMENT + 03-JJonline
    const rmbRes = await requestEdge('/api/receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: 'Wei Zhang',
        studentName: 'Lucas Zhang',
        program: '03-JJonline',
        term: '2027 Spring',
        amount: 5180,
        currency: 'RMB',
        paymentRail: 'Alipay_RMB',
        referenceNumber: 'KEYUS-ALI-202701',
        contactEmail: 'wei@example.org',
      }),
    });
    const rmbBody = await rmbRes.json();
    metrics.api_tests_verified += 1;
    check(
      'Suite F',
      rmbRes.status === 201 &&
        rmbBody.ok === true &&
        rmbBody.ledger_record.qb_class === '03-JJonline' &&
        rmbBody.ledger_record.settlement_status === 'PENDING_USD_SETTLEMENT',
      `POST /api/receipt valid Alipay RMB failed: status=${rmbRes.status}`
    );

    // Test 3: Prohibited WeChat RMB charitable donation -> 400 compliance block
    const blockedRes = await requestEdge('/api/receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: 'Donor Test',
        studentName: 'General Fund',
        program: '05-UnrestrictedDonations',
        term: '2027 Spring',
        amount: 500,
        currency: 'RMB',
        paymentRail: 'WeChat_RMB',
        referenceNumber: 'WX-DONATION-BLOCK',
        contactEmail: 'donor@example.org',
      }),
    });
    const blockedBody = await blockedRes.json();
    metrics.api_tests_verified += 1;
    check(
      'Suite F',
      blockedRes.status === 400 &&
        blockedBody.ok === false &&
        /prohibited for tax-deductible charitable donations/i.test(blockedBody?.errors?.paymentRail || ''),
      `POST /api/receipt failed to block charitable WeChat RMB donation: status=${blockedRes.status}`
    );

    // Test 4: CSV formula injection payload -> 201 & neutralized with leading apostrophe
    const formulaRes = await requestEdge('/api/receipt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        parentName: '=HYPERLINK("https://evil.invalid","Click")',
        studentName: '+SUM(1,2)',
        program: '01-BrighterBee',
        term: '2027 Spring',
        amount: 692.38,
        currency: 'USD',
        paymentRail: 'Zelle',
        referenceNumber: '@REF-INJECT-01',
        contactEmail: 'security@example.org',
      }),
    });
    const formulaBody = await formulaRes.json();
    metrics.api_tests_verified += 1;
    check(
      'Suite F',
      formulaRes.status === 201 &&
        formulaBody.ledger_record.parent_name.startsWith("'=HYPERLINK") &&
        formulaBody.ledger_record.student_name.startsWith("'+SUM") &&
        formulaBody.ledger_record.reference_number.startsWith("'@REF-") &&
        formulaBody.qb_csv_row.includes("'=HYPERLINK"),
      'POST /api/receipt failed CSV formula-injection neutralization'
    );

    // Test 5: GET /api/receipt -> 405 Method Not Allowed
    const getApiRes = await requestEdge('/api/receipt', { method: 'GET' });
    metrics.api_tests_verified += 1;
    check('Suite F', getApiRes.status === 405, `GET /api/receipt expected 405, got ${getApiRes.status}`);

    // ------------------------------------------------------------------------
    // Write H3 Evidence Manifest
    // ------------------------------------------------------------------------
    const allPassed = metrics.failed_assertions === 0;
    const finishedAt = new Date().toISOString();
    const siteManifestSha256 = computeSiteManifestSha256(SITE_DIR);

    const h3Manifest = {
      schema_version: '1.0.0',
      gate_id: 'H3',
      gate_name: 'HARD STOP GATE H3 — Playwright 6-Suite Compliance & Conversion Sentinel Evidence',
      task_slug: '12-19-aha-learning-m1-assembly',
      owner_workstream: 'W5 (wt-compliance-sentinel)',
      staging_sentinel_status: allPassed ? 'PASS_100_PERCENT' : 'FAIL',
      production_post_cutover_status: 'PENDING_H4_DNS_CUTOVER',
      blocks_staging_promotion: !allPassed,
      blocks_production_deploy: !allPassed,
      transport_mode: transportMode,
      verified_at_utc: finishedAt,
      started_at_utc: startedAt,
      site_manifest_sha256: siteManifestSha256,
      playwright_ci_spec_ref: 'aha-learning-5yr/m1-assembly/compliance-sentinel/tests/compliance-sentinel.spec.ts',
      github_workflow_ref: 'aha-learning-5yr/m1-assembly/compliance-sentinel/.github/workflows/compliance-sentinel.yml',
      metrics,
      suites,
      audited_routes: ALL_ROUTES,
      post_cutover_verification_requirements: {
        status: 'PENDING_H4_DNS_CUTOVER',
        t_plus_1h_command:
          'cd aha-learning-5yr/m1-assembly/compliance-sentinel && SENTINEL_MODE=production BASE_URL=https://ahalearninginc.org RECORD_HAR=1 npx playwright test',
        required_artifacts: [
          'Zero-ad-tech HAR archive (njdpa-zero-adtech-audit.har) across ahalearninginc.org',
          'Playwright HTML & JSON report confirming 100% pass across Suites A–F on live DNS',
          'Live $1 Zeffy 501(c)(3) donation receipt & /payment structured receipt smoke proof',
        ],
      },
    };

    fs.mkdirSync(GATES_DIR, { recursive: true });
    fs.writeFileSync(H3_EVIDENCE_PATH, `${JSON.stringify(h3Manifest, null, 2)}\n`, 'utf8');

    // Print crisp human + machine-readable summary
    console.log('========================================================================');
    console.log(' Aha Learning Inc. — Local Staging Compliance Sentinel (Suites A–F)');
    console.log('========================================================================');
    console.log(`Transport Mode : ${transportMode}`);
    console.log(`Site SHA-256   : ${siteManifestSha256}`);
    console.log(`Routes Audited : ${metrics.routes_audited} | Assets: ${metrics.assets_audited} | 301s: ${metrics.redirects_verified} | API Tests: ${metrics.api_tests_verified}`);
    console.log('------------------------------------------------------------------------');
    for (const [key, s] of Object.entries(suites)) {
      const badge = s.failed === 0 ? 'PASS' : 'FAIL';
      console.log(`[${badge}] ${key} — ${s.name}: ${s.passed} passed, ${s.failed} failed`);
      for (const f of s.failures) {
        console.error(`       x ${f}`);
      }
    }
    console.log('------------------------------------------------------------------------');
    console.log(
      JSON.stringify({
        staging_sentinel_status: h3Manifest.staging_sentinel_status,
        production_post_cutover_status: h3Manifest.production_post_cutover_status,
        passed_assertions: metrics.passed_assertions,
        failed_assertions: metrics.failed_assertions,
        ad_tech_requests_detected: metrics.ad_tech_requests_detected,
        sawyer_iframes_detected: metrics.sawyer_iframes_detected,
        inline_scripts_detected: metrics.inline_scripts_detected,
        inline_styles_detected: metrics.inline_styles_detected,
        h3_evidence_path: 'aha-learning-5yr/m1-assembly/gates/h3-sentinel-evidence.json',
      })
    );

    if (!allPassed) {
      process.exitCode = 1;
    }
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  }
}
