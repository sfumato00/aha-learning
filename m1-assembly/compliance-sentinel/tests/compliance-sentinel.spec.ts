/**
 * Aha Learning Inc. — 6-Suite Automated Compliance & Conversion Sentinel (Playwright CI)
 *
 * Enforces:
 *   Suite A — NJDPA A5328 Zero-Ad-Tech Network Wall & Strict CSP (script-src 'self')
 *   Suite B — SEO & Brand Hygiene (zero noindex, zero "Site Title", canonical, zero stale 2023)
 *   Suite C — Zero Legal Bracket Placeholders & Functional /agreements + /privacy-policy
 *   Suite D — Link Integrity, Zero Internal 4xx/5xx & Zero Typo/Admin/Vendor Leaks
 *   Suite E — Core Conversion & Multi-Rail Payment Smoke (/brighter-bee-register, /register, /donate, /payment)
 *   Suite F — Cloudflare Pages _redirects (301), _headers Security Policy & /api/receipt Contract
 */

import { test, expect } from '@playwright/test';

const AD_TECH_BLOCKLIST: RegExp[] = [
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

const ALL_ROUTES: string[] = [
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

const LEGACY_301_REDIRECTS: Array<{ from: string; expectedLocation: string }> = [
  { from: '/payment-new', expectedLocation: '/payment' },
  { from: '/payment-4', expectedLocation: '/payment' },
  { from: '/markup/ad', expectedLocation: '/' },
  { from: '/sitemap.ols.xml', expectedLocation: '/sitemap.xml' },
  { from: '/shop/legacy-product-01', expectedLocation: '/programs' },
  { from: '/ola/services', expectedLocation: '/register' },
];

function normalizePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1);
  }
  return pathname || '/';
}

// ============================================================================
// SUITES A, B, C, D — Full-Site 16-Route Compliance, SEO, Legal & Link Audit
// ============================================================================
test.describe('Suites A–D: Full-Site NJDPA A5328, SEO, Legal & Hygiene Matrix', () => {
  for (const route of ALL_ROUTES) {
    test(`Route ${route} passes Suites A, B, C & D`, async ({ page, baseURL }) => {
      const origin = new URL(baseURL || 'http://127.0.0.1:8788').origin;
      const blockedAdTechRequests: string[] = [];
      const internalHttpErrors: string[] = [];
      const pageErrors: string[] = [];
      const cspConsoleViolations: string[] = [];

      page.on('request', (req) => {
        const reqUrl = req.url();
        if (AD_TECH_BLOCKLIST.some((pattern) => pattern.test(reqUrl))) {
          blockedAdTechRequests.push(reqUrl);
        }
      });

      page.on('response', (res) => {
        if (res.status() >= 400 && res.url().startsWith(origin)) {
          internalHttpErrors.push(`${res.status()} ${res.url()}`);
        }
      });

      page.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });

      page.on('console', (msg) => {
        if (msg.type() === 'error' && /content security policy/i.test(msg.text())) {
          cspConsoleViolations.push(msg.text());
        }
      });

      const response = await page.goto(route, { waitUntil: 'networkidle', timeout: 30_000 });
      expect(response, `Expected HTTP response for ${route}`).not.toBeNull();
      expect(response?.status(), `Expected HTTP 200 on ${route}`).toBe(200);

      // --- Suite A: NJDPA A5328 Zero-Ad-Tech & Strict CSP ---
      expect(
        blockedAdTechRequests,
        `Suite A FAIL: Ad-tech or remarketing network requests detected on ${route}`
      ).toEqual([]);

      const sawyerIframes = await page.locator('iframe[src*="hisawyer.com"]').count();
      expect(sawyerIframes, `Suite A FAIL: Embedded hisawyer.com iframe found on ${route}`).toBe(0);

      if (route !== '/donate') {
        const anyIframes = await page.locator('iframe').count();
        expect(anyIframes, `Suite A FAIL: Unexpected iframe found on child/family page ${route}`).toBe(0);
      }

      const inlineScriptCount = await page.locator('script:not([src])').count();
      expect(
        inlineScriptCount,
        `Suite A FAIL: Inline <script> tag violates script-src 'self' CSP on ${route}`
      ).toBe(0);

      const inlineStyleCount = await page.locator('[style]').count();
      expect(
        inlineStyleCount,
        `Suite A FAIL: Inline style attribute violates style-src 'self' CSP on ${route}`
      ).toBe(0);

      expect(cspConsoleViolations, `Suite A FAIL: Browser reported CSP violations on ${route}`).toEqual([]);
      expect(pageErrors, `Runtime JS error on ${route}`).toEqual([]);

      // --- Suite B: SEO & Brand Hygiene ---
      const title = (await page.title()).trim();
      expect(title.length, `Suite B FAIL: Empty/short <title> on ${route}`).toBeGreaterThan(3);
      expect(title, `Suite B FAIL: Default "Site Title" found on ${route}`).not.toContain('Site Title');

      const robotsMeta = page.locator('meta[name="robots"]').first();
      if ((await robotsMeta.count()) > 0) {
        const robotsContent = (await robotsMeta.getAttribute('content')) || '';
        expect(
          robotsContent.toLowerCase(),
          `Suite B FAIL: noindex directive found on public route ${route}`
        ).not.toContain('noindex');
      }

      const canonicalHref = await page.locator('link[rel="canonical"]').first().getAttribute('href');
      expect(canonicalHref, `Suite B FAIL: Missing canonical link on ${route}`).toBeTruthy();
      expect(canonicalHref).toMatch(/^https:\/\/ahalearninginc\.org\//);
      expect(normalizePath(new URL(canonicalHref as string).pathname)).toBe(normalizePath(route));

      const footerText = await page.locator('footer').innerText();
      expect(footerText, `Suite B FAIL: Stale 2023 copyright detected on ${route}`).not.toMatch(
        STALE_COPYRIGHT_RE
      );

      // --- Suite C: Zero Legal Placeholders & /agreements / /privacy-policy Availability ---
      const bodyText = await page.locator('body').innerText();
      expect(bodyText, `Suite C FAIL: Unfilled legal placeholder bracket found on ${route}`).not.toMatch(
        LEGAL_PLACEHOLDER_RE
      );

      if (route === '/privacy-policy') {
        expect(
          bodyText,
          'Suite C FAIL: Legacy "Advertising partners" disclosure still present on /privacy-policy'
        ).not.toMatch(/Advertising partners/i);
        expect(bodyText).toMatch(/NJDPA/i);
        expect(bodyText).toMatch(/A5328/i);
      }

      if (route === '/agreements') {
        expect(
          bodyText,
          'Suite C FAIL: /agreements is stuck on "Loading files"'
        ).not.toContain('Loading files');
        await expect(page.locator('#photo-release-form')).toBeVisible();
      }

      // --- Suite D: Link Integrity, HTTP 404 & Info-Leak Guard ---
      const rawHtml = await page.content();
      expect(
        rawHtml,
        `Suite D FAIL: Forbidden typo email, admin path leak, or vendor name on ${route}`
      ).not.toMatch(FORBIDDEN_LEAKS_RE);

      const brokenAnchors = await page.evaluate(() => {
        const anchors = Array.from(document.querySelectorAll('a'));
        const bad: string[] = [];
        for (const a of anchors) {
          const href = a.getAttribute('href');
          if (href === null || href.trim() === '' || href.trim() === '#' || /^javascript:/i.test(href.trim())) {
            bad.push(`${a.textContent?.trim() || '(empty)'} -> href=${String(href)}`);
          }
        }
        return bad;
      });
      expect(brokenAnchors, `Suite D FAIL: Dead or empty CTA/anchor links on ${route}`).toEqual([]);

      expect(
        internalHttpErrors,
        `Suite D FAIL: Broken internal subresources (HTTP >= 400) on ${route}`
      ).toEqual([]);
    });
  }
});

// ============================================================================
// SUITE E — Core Conversion, Zero-Tracker Schedule & Multi-Rail Payment Smoke
// ============================================================================
test.describe('Suite E: Core Conversion & Payment Rail Smoke Tests', () => {
  test('/brighter-bee-register renders interactive schedule & Parent/Guardian handoff (not static JPEG)', async ({
    page,
  }) => {
    await page.goto('/brighter-bee-register', { waitUntil: 'networkidle' });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('251 Washington Street');
    expect(bodyText).toContain('PS#16');
    expect(bodyText).toContain('10% Sibling Discount');
    expect(bodyText).toContain('2027');

    // Must render interactive registration buttons (never a bare static JPEG)
    const liveScheduleButtons = page.locator('.schedule-mount [data-sawyer-handoff]');
    await expect(liveScheduleButtons.first()).toBeVisible();
    expect(await liveScheduleButtons.count()).toBeGreaterThanOrEqual(7);

    // Clicking Register must open Parent/Guardian-Only external handoff modal with locked CTA until confirmed
    await liveScheduleButtons.first().click();
    const modal = page.locator('[data-handoff-modal="sawyer"]');
    await expect(modal).toBeVisible();

    const continueLink = modal.locator('#sawyer-handoff-continue');
    await expect(continueLink).toHaveAttribute('aria-disabled', 'true');

    await modal.locator('#sawyer-adult-confirm').check();
    await expect(continueLink).toHaveAttribute('aria-disabled', 'false');
    await expect(continueLink).toHaveAttribute('href', /^https:\/\/www\.hisawyer\.com\/aha-learning-inc/);
  });

  test('/register dynamically mounts all 18 offerings from schedules.json & filters cleanly', async ({
    page,
  }) => {
    await page.goto('/register', { waitUntil: 'networkidle' });

    const cards = page.locator('.schedule-mount .schedule-card');
    await expect(cards).toHaveCount(18);
    await expect(page.locator('[data-schedule-count]')).toContainText('18');

    // Test category filter pills (Online Math, English, Chinese, Brighter Bee)
    await page.locator('[data-filter-pill="english"]').click();
    expect(await cards.count()).toBeGreaterThanOrEqual(2);

    await page.locator('[data-filter-pill="chinese"]').click();
    expect(await cards.count()).toBeGreaterThanOrEqual(3);

    await page.locator('[data-filter-pill="brighter-bee"]').click();
    expect(await cards.count()).toBeGreaterThanOrEqual(7);

    await page.locator('[data-filter-pill="all"]').click();
    await expect(cards).toHaveCount(18);

    // Verify Parent/Guardian-Only Sawyer handoff modal lock/unlock behavior
    await cards.first().locator('[data-sawyer-handoff]').click();
    const modal = page.locator('[data-handoff-modal="sawyer"]');
    await expect(modal).toBeVisible();
    await expect(modal.locator('#sawyer-handoff-continue')).toHaveAttribute('aria-disabled', 'true');
    await modal.locator('#sawyer-adult-confirm').check();
    await expect(modal.locator('#sawyer-handoff-continue')).toHaveAttribute('aria-disabled', 'false');
  });

  test('/donate renders 501(c)(3) EIN 92-2493977, Zeffy 0%-fee shell & no-WeChat/Alipay donation rule', async ({
    page,
  }) => {
    await page.goto('/donate', { waitUntil: 'networkidle' });

    await expect(page.locator('#zeffy-donation-shell')).toBeVisible();
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('92-2493977');
    expect(bodyText).toMatch(/Zeffy/i);
    expect(bodyText).toMatch(/0%/);
    expect(bodyText).toMatch(/WeChat Pay and Alipay.*prohibited/i);
    expect(bodyText).toContain('严禁使用微信支付或支付宝');
  });

  test('/payment renders verified Zelle, key.us RMB rail & working 30-second receipt form', async ({
    page,
  }) => {
    await page.goto('/payment', { waitUntil: 'networkidle' });

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('AhaLearning Inc');
    expect(bodyText).toContain('ahalearninginc@gmail.com');
    expect(bodyText).toContain('https://key.us/s/YBeyzzNmba');
    await expect(page.locator('a[href="https://key.us/s/YBeyzzNmba"]')).toBeVisible();

    // 1. Submitting empty form must trigger structured client validation errors
    await page.locator('#receipt-submit-btn').click();
    await expect(page.locator('#receipt-form-errors')).toBeVisible();

    // 2. Submitting valid Zelle receipt must succeed & populate QuickBooks CSV preview
    await page.fill('#parentName', 'Mei Lin');
    await page.fill('#studentName', 'Alex Lin');
    await page.selectOption('#program', '02-OnlineMathEng');
    await page.fill('#term', '2027 Spring');
    await page.selectOption('#paymentRail', 'Zelle');
    await page.selectOption('#currency', 'USD');
    await page.fill('#amount', '3036.00');
    await page.fill('#referenceNumber', 'ZELLE-SENTINEL-2027');
    await page.fill('#contactEmail', 'parent@example.org');
    await page.locator('#receipt-submit-btn').click();

    await expect(page.locator('#receipt-confirmation')).toBeVisible();
    await expect(page.locator('#receipt-confirmation')).toContainText('02-OnlineMathEng');
    await expect(page.locator('#qb-export-panel')).toBeVisible();
    await expect(page.locator('#qb-csv-preview')).toContainText('ZELLE-SENTINEL-2027');
  });

  test('/learning-peers locks Course Pod scheduling behind Pre-Classroom VPC consent & enforces 18+ tutor hold', async ({
    page,
  }) => {
    await page.goto('/learning-peers', { waitUntil: 'networkidle' });

    await expect(page.locator('#vpc-locked-panel')).toBeVisible();
    await expect(page.locator('#vpc-unlocked-panel')).toBeHidden();

    // Under-18 mentor application must be held under Gate H1 (D-LEGAL-002)
    await page.fill('#tutor-name', 'Youth Applicant');
    await page.fill('#tutor-email', 'youth@example.org');
    await page.fill('#tutor-age', '16');
    await page.fill('#tutor-state', 'New Jersey');
    await page.fill('#tutor-subjects', 'Math');
    await page.check('#tutor-checkr');
    await page.locator('#lp-tutor-form button[type="submit"]').click();
    await expect(page.locator('#tutor-feedback-box')).toBeVisible();
    await expect(page.locator('#tutor-feedback-box')).toContainText(/Under-18 mentor onboarding is currently paused/i);
  });
});

// ============================================================================
// SUITE F — Redirects (301), Security Headers (_headers) & /api/receipt API
// ============================================================================
test.describe('Suite F: Redirects, Edge Security Headers & Receipt API Governance', () => {
  for (const rule of LEGACY_301_REDIRECTS) {
    test(`HTTP 301 redirect: ${rule.from} -> ${rule.expectedLocation}`, async ({ request }) => {
      const res = await request.get(rule.from, { maxRedirects: 0 });
      expect(res.status(), `Expected 301 redirect for ${rule.from}`).toBe(301);
      const location = res.headers()['location'] || '';
      const resolvedPath = location.startsWith('http') ? new URL(location).pathname : location;
      expect(normalizePath(resolvedPath)).toBe(normalizePath(rule.expectedLocation));
    });
  }

  test('Strict Cloudflare Pages security headers enforced on / and scoped Zeffy CSP on /donate', async ({
    request,
  }) => {
    const homeRes = await request.get('/');
    expect(homeRes.status()).toBe(200);
    const homeHeaders = homeRes.headers();

    expect(homeHeaders['content-security-policy']).toContain("script-src 'self'");
    expect(homeHeaders['content-security-policy']).toContain("frame-src 'none'");
    expect(homeHeaders['strict-transport-security']).toContain('max-age=31536000');
    expect(homeHeaders['x-content-type-options']).toBe('nosniff');
    expect(homeHeaders['x-frame-options']).toBe('DENY');
    expect(homeHeaders['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(homeHeaders['permissions-policy']).toContain('browsing-topics=()');

    const donateRes = await request.get('/donate');
    expect(donateRes.status()).toBe(200);
    const donateCsp = donateRes.headers()['content-security-policy'] || '';
    expect(donateCsp).toContain("script-src 'self'");
    expect(donateCsp).toContain('frame-src https://www.zeffy.com https://zeffy.com');
  });

  test('POST /api/receipt validates QuickBooks 6-Class mapping, blocks RMB donations & sanitizes CSV injection', async ({
    request,
  }) => {
    // Valid Zelle receipt with hostile CSV formula payload
    const validRes = await request.post('/api/receipt', {
      data: {
        parentName: '=HYPERLINK("https://evil.invalid","Click")',
        studentName: 'Alex Lin',
        program: '02-OnlineMathEng',
        term: '2027 Spring',
        amount: 3036,
        currency: 'USD',
        paymentRail: 'Zelle',
        referenceNumber: '+ZELLE-998877',
        contactEmail: 'parent@example.org',
      },
    });
    expect(validRes.status()).toBe(201);
    const validBody = await validRes.json();
    expect(validBody.ok).toBe(true);
    expect(validBody.ledger_record.qb_class).toBe('02-OnlineMathEng');
    expect(validBody.ledger_record.parent_name.startsWith("'=HYPERLINK")).toBe(true);
    expect(validBody.ledger_record.reference_number.startsWith("'+ZELLE-")).toBe(true);

    // Prohibited WeChat RMB charitable donation must return 400
    const blockedRes = await request.post('/api/receipt', {
      data: {
        parentName: 'Test Donor',
        studentName: 'General Fund',
        program: '05-UnrestrictedDonations',
        term: '2027 Spring',
        amount: 500,
        currency: 'RMB',
        paymentRail: 'WeChat_RMB',
        referenceNumber: 'WX-BLOCK-01',
        contactEmail: 'donor@example.org',
      },
    });
    expect(blockedRes.status()).toBe(400);
    const blockedBody = await blockedRes.json();
    expect(blockedBody.ok).toBe(false);
    expect(blockedBody.errors.paymentRail).toMatch(/prohibited for tax-deductible charitable donations/i);
  });
});
