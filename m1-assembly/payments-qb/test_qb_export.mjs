/**
 * Automated Verification Suite for TechSoup QuickBooks Online Plus 6-Class CSV Exporter
 * and Cloudflare Pages Function (/api/receipt).
 * Uses Node built-in node:assert/strict — exits 0 on 100% pass.
 */

import assert from 'node:assert/strict';
import {
  QB_CLASSES,
  PAYMENT_RAILS,
  CSV_HEADERS,
  sanitizeCsvValue,
  formatCsvCell,
  exportQuickBooksCsv,
  parseCsvLine,
} from './qb_csv_exporter.mjs';
import { onRequestPost } from '../site/functions/api/receipt.js';

let passed = 0;

function runTest(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function runAsyncTest(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// 1. All 6 canonical TechSoup QuickBooks classes + Zelle 0% + key.us RMB + exact dollar reconciliation
runTest('Exports all 6 TechSoup QuickBooks classes with exact cent-level reconciliation', () => {
  const sampleLedger = [
    {
      receiptId: 'AHA-2027-0001',
      date: '2027-01-12',
      parentName: 'Mei Lin',
      studentName: 'Alex Lin',
      qbClass: '01-BrighterBee',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 1433.88,
      referenceNumber: 'ZELLE-20270112-A1',
      term: '2027 Spring',
      notes: '2-Class Bundle (Jersey City)',
    },
    {
      receiptId: 'AHA-2027-0002',
      date: '2027-01-13',
      parentName: 'David Chen',
      studentName: 'Chloe Chen',
      qbClass: '02-OnlineMathEng',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 3036.0,
      referenceNumber: 'ZELLE-20270113-B2',
      term: '2027 Spring',
      notes: 'AMC 8 Dr. Qin (46 classes)',
    },
    {
      receiptId: 'AHA-2027-0003',
      date: '2027-01-14',
      parentName: 'Wei Zhang',
      studentName: 'Lucas Zhang',
      qbClass: '03-JJonline',
      paymentRail: 'Alipay_RMB',
      currency: 'RMB',
      amount: 5180.0,
      usdEquivalent: 720.55,
      referenceNumber: 'KEYUS-ALI-88412',
      term: '2027 Spring',
      notes: 'Intermediate Xin Shuangshuang via Course Pod',
    },
    {
      receiptId: 'AHA-2027-0004',
      date: '2027-01-15',
      parentName: 'Grace Wu',
      studentName: 'Ethan Wu',
      qbClass: '04-LearningPeers',
      paymentRail: 'WeChat_RMB',
      currency: 'RMB',
      amount: 2150.5,
      referenceNumber: 'KEYUS-WX-99104',
      term: '2027 Spring',
      notes: 'Homework Hero 1-on-1 Mentoring',
    },
    {
      receiptId: 'AHA-2027-0005',
      date: '2027-01-16',
      parentName: 'Sarah Miller',
      qbClass: '05-UnrestrictedDonations',
      paymentRail: 'Zeffy',
      currency: 'USD',
      amount: 250.0,
      referenceNumber: 'ZEFFY-501C3-4410',
      notes: '0% fee community scholarship gift',
    },
    {
      receiptId: 'AHA-2027-0006',
      date: '2027-01-17',
      parentName: 'Hudson Valley Education Foundation',
      qbClass: '06-RestrictedGrants',
      paymentRail: 'Check_DAF',
      currency: 'USD',
      amount: 5000.0,
      referenceNumber: 'GRANT-WIRE-2027-01',
      notes: 'Bilingual literacy restricted grant',
    },
    {
      receiptId: 'AHA-2027-0007',
      date: '2027-01-18',
      parentName: 'Priya Patel',
      studentName: 'Aarav Patel',
      qbClass: '01-BrighterBee',
      paymentRail: 'Sawyer',
      currency: 'USD',
      amount: 2175.39,
      referenceNumber: 'SAWYER-ORD-7712',
      term: '2027 Spring',
      notes: '3-Class Bundle with sibling check',
    },
    {
      receiptId: 'AHA-2027-0008',
      date: '2027-01-19',
      parentName: 'Hannah Kim',
      studentName: 'Noah Kim',
      qbClass: '01-BrighterBee',
      paymentRail: 'PayPal',
      currency: 'USD',
      amount: 1236.15,
      referenceNumber: 'PP-FALLBACK-3190',
      term: '2027 Spring',
      notes: 'Private Violin 1-on-1',
    },
  ];

  const result = exportQuickBooksCsv(sampleLedger);
  assert.equal(result.rowCount, 8);
  assert.equal(result.summary.reconciliationOk, true);

  // Direct USD: 1433.88 + 3036.00 + 250.00 + 5000.00 + 2175.39 + 1236.15 = 13131.42
  assert.equal(result.summary.totalDirectUsd, '13131.42');
  // RMB: 5180.00 + 2150.50 = 7330.50
  assert.equal(result.summary.totalRmb, '7330.50');
  // Settled FX USD from RMB: 720.55 (Alipay settled; WeChat pending settlement = 0.00 USD until settled)
  assert.equal(result.summary.settledUsdFromRmb, '720.55');
  assert.equal(result.summary.pendingRmbCount, 1);
  // Grand Total USD: 13131.42 + 720.55 = 13851.97
  assert.equal(result.summary.grandTotalUsd, '13851.97');

  // Verify every single class in QB_CLASSES is accounted for
  for (const classCode of Object.keys(QB_CLASSES)) {
    assert.ok(result.summary.byClass[classCode].count >= 1, `Missing class ${classCode}`);
  }
  assert.equal(result.summary.byClass['01-BrighterBee'].usd, '4845.42');
  assert.equal(result.summary.byClass['02-OnlineMathEng'].usd, '3036.00');
  assert.equal(result.summary.byClass['03-JJonline'].usd, '720.55');
  assert.equal(result.summary.byClass['03-JJonline'].rmb, '5180.00');
  assert.equal(result.summary.byClass['04-LearningPeers'].usd, '0.00');
  assert.equal(result.summary.byClass['04-LearningPeers'].rmb, '2150.50');
  assert.equal(result.summary.byClass['05-UnrestrictedDonations'].usd, '250.00');
  assert.equal(result.summary.byClass['06-RestrictedGrants'].usd, '5000.00');

  // Verify RFC 4180 round-trip row structure & currency memo tags
  const lines = result.csv.trim().split('\r\n');
  assert.equal(lines.length, 9); // 1 header + 8 rows
  const parsedHeader = parseCsvLine(lines[0]);
  assert.deepEqual(parsedHeader, [...CSV_HEADERS]);

  const alipayRow = parseCsvLine(lines[3]);
  assert.equal(alipayRow.length, CSV_HEADERS.length);
  assert.match(alipayRow[14], /FX: RMB 5180\.00 via key\.us -> USD 720\.55/);

  const wechatRow = parseCsvLine(lines[4]);
  assert.equal(wechatRow.length, CSV_HEADERS.length);
  assert.equal(wechatRow[11], '0.00');
  assert.equal(wechatRow[13], 'PENDING_USD_SETTLEMENT');
  assert.match(wechatRow[14], /RMB 2150\.50 via key\.us - Pending USD Settlement/);

  const zelleRow = parseCsvLine(lines[1]);
  assert.match(zelleRow[12], /0% fee \(ahalearninginc@gmail\.com\)/);
});

// 2. Decimal camp & extended-care reconciliation (zero IEEE-754 float drift)
runTest('Reconciles Brighter Bee fractional camp + extended care rates without float drift', () => {
  const campTx = [
    {
      receiptId: 'CAMP-01',
      date: '2027-04-05',
      parentName: 'Lin Family',
      studentName: 'Emma Lin',
      qbClass: '01-BrighterBee',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 113.6,
      referenceNumber: 'Z-CAMP-1',
    },
    {
      receiptId: 'CAMP-02',
      date: '2027-04-05',
      parentName: 'Lin Family',
      studentName: 'Emma Lin',
      qbClass: '01-BrighterBee',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 12.36,
      referenceNumber: 'Z-EXT-2',
    },
    {
      receiptId: 'CAMP-03',
      date: '2027-04-06',
      parentName: 'Park Family',
      studentName: 'Leo Park',
      qbClass: '01-BrighterBee',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 692.38,
      referenceNumber: 'Z-SINGLE-3',
    },
    {
      receiptId: 'CAMP-04',
      date: '2027-04-06',
      parentName: 'Park Family',
      studentName: 'Mia Park',
      qbClass: '01-BrighterBee',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 30.0,
      referenceNumber: 'Z-TRIAL-4',
    },
  ];
  const out = exportQuickBooksCsv(campTx);
  assert.equal(out.summary.grandTotalUsd, '848.34');
  assert.equal(out.summary.reconciliationOk, true);
});

// 3. CSV formula-injection neutralization & RFC 4180 special character quoting
runTest('Sanitizes CSV formula injection (=, +, -, @, leading spaces, newlines, quotes)', () => {
  assert.equal(sanitizeCsvValue('=CMD|\' /C calc\'!A0'), "'=CMD|' /C calc'!A0");
  assert.equal(sanitizeCsvValue('+SUM(A1:A10)'), "'+SUM(A1:A10)");
  assert.equal(sanitizeCsvValue('-1+1'), "'-1+1");
  assert.equal(sanitizeCsvValue('@SUM(1,2)'), "'@SUM(1,2)");
  assert.equal(sanitizeCsvValue('   =HYPERLINK("https://example.org","Click")'), '\'=HYPERLINK("https://example.org","Click")');

  const hostileTx = [
    {
      receiptId: 'SEC-01',
      date: '2027-02-01',
      parentName: '=HYPERLINK("https://malicious.invalid","Click")',
      studentName: '+2+3, "Quoted"\nInjectedLine',
      qbClass: '02-OnlineMathEng',
      paymentRail: 'Zelle',
      currency: 'USD',
      amount: 66.0,
      referenceNumber: '@REF-999',
      notes: '-DROP TABLE ledger; "test", ok',
    },
  ];

  const out = exportQuickBooksCsv(hostileTx);
  const lines = out.csv.trim().split('\r\n');
  assert.equal(lines.length, 2, 'Embedded newline must be flattened to prevent row splitting');
  const cols = parseCsvLine(lines[1]);
  assert.equal(cols.length, CSV_HEADERS.length);
  assert.ok(cols[2].startsWith("'=HYPERLINK"), 'Parent name formula must be neutralized');
  assert.ok(cols[3].startsWith("'+2+3"), 'Student name formula must be neutralized');
  assert.ok(!cols[3].includes('\n'), 'Newlines must be removed');
  assert.ok(cols[8].startsWith("'@REF-999"), 'Reference number formula must be neutralized');
  assert.ok(cols[14].includes('-DROP TABLE'), 'Safe memo retains text inside sanitized cell');

  // Verify formatCsvCell quotes commas and escapes double quotes per RFC 4180
  assert.equal(formatCsvCell('Smith, "Jr."'), '"Smith, ""Jr."""');
});

// 4. Malformed input & charitable compliance rejections
runTest('Rejects unknown QuickBooks class, invalid dates, negative amounts, and RMB charitable donations', () => {
  const baseValid = {
    receiptId: 'VALID-1',
    date: '2027-03-01',
    parentName: 'Test Parent',
    studentName: 'Test Student',
    qbClass: '01-BrighterBee',
    paymentRail: 'Zelle',
    currency: 'USD',
    amount: 100,
    referenceNumber: 'REF-100',
  };

  assert.throws(() => exportQuickBooksCsv([]), /non-empty array/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, qbClass: '99-UnknownClass' }]), /invalid QuickBooks Class/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, paymentRail: 'CryptoCoin' }]), /invalid paymentRail/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, amount: -50 }]), /finite positive number/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, amount: 0 }]), /finite positive number/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, date: '2027-02-30' }]), /valid ISO YYYY-MM-DD/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, currency: 'EUR' }]), /USD or RMB/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, referenceNumber: '12' }]), /at least 3 characters/);
  assert.throws(() => exportQuickBooksCsv([{ ...baseValid, paymentRail: 'Alipay_RMB', currency: 'USD' }]), /requires currency "RMB"/);

  // Critical compliance enforcement: WeChat Pay & Alipay prohibited for tax-deductible donations!
  assert.throws(
    () =>
      exportQuickBooksCsv([
        {
          ...baseValid,
          qbClass: '05-UnrestrictedDonations',
          paymentRail: 'WeChat_RMB',
          currency: 'RMB',
        },
      ]),
    /COMPLIANCE_BLOCK/
  );
  assert.throws(
    () =>
      exportQuickBooksCsv([
        {
          ...baseValid,
          qbClass: '06-RestrictedGrants',
          paymentRail: 'Alipay_RMB',
          currency: 'RMB',
        },
      ]),
    /COMPLIANCE_BLOCK/
  );
});

// 5. Cloudflare Pages Function (/api/receipt) end-to-end tests
await runAsyncTest('Cloudflare Pages Function /api/receipt validates, sanitizes, and maps QuickBooks Class', async () => {
  const validReq = new Request('https://ahalearninginc.org/api/receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      parentName: '=EvilFormulaParent',
      studentName: 'Alex Lin',
      program: '02-OnlineMathEng',
      term: '2027 Spring',
      amount: 3036,
      currency: 'USD',
      paymentRail: 'Zelle',
      referenceNumber: 'ZELLE-882910',
      contactEmail: 'parent@example.org',
      wechatId: 'alex_parent_wx',
      screenshotMeta: {
        fileName: 'zelle-receipt.png',
        mimeType: 'image/png',
        fileSizeBytes: 184320,
      },
    }),
  });

  const kvWrites = [];
  const mockEnv = {
    RECEIPT_LEDGER_KV: {
      async put(key, value) {
        kvWrites.push({ key, value });
      },
    },
  };

  const res = await onRequestPost({ request: validReq, env: mockEnv });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.match(body.receipt_id, /^AHA-RCPT-\d{8}-[A-F0-9]{8}$/);
  assert.equal(body.storage_mode, 'CLOUDFLARE_KV_PERSISTED');
  assert.equal(body.ledger_record.qb_class, '02-OnlineMathEng');
  assert.equal(body.ledger_record.parent_name, "'=EvilFormulaParent");
  assert.equal(kvWrites.length, 1);

  const parsedRow = parseCsvLine(body.qb_csv_row);
  assert.equal(parsedRow.length, CSV_HEADERS.length);
  assert.equal(parsedRow[4], '02-OnlineMathEng');

  // Verify compliance block on /api/receipt for WeChat RMB donation attempt
  const blockedReq = new Request('https://ahalearninginc.org/api/receipt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      parentName: 'Donor Name',
      studentName: 'General Fund',
      program: '05-UnrestrictedDonations',
      term: '2027 Spring',
      amount: 500,
      currency: 'RMB',
      paymentRail: 'WeChat_RMB',
      referenceNumber: 'WX-999111',
      contactEmail: 'donor@example.org',
    }),
  });
  const blockedRes = await onRequestPost({ request: blockedReq, env: {} });
  assert.equal(blockedRes.status, 400);
  const blockedBody = await blockedRes.json();
  assert.equal(blockedBody.ok, false);
  assert.match(blockedBody.errors.paymentRail, /prohibited for tax-deductible charitable donations/i);
});

if (process.exitCode && process.exitCode !== 0) {
  console.error('QuickBooks CSV & Receipt API tests FAILED.');
  process.exit(1);
}

console.log(`\nALL ${passed} TESTS PASSED (${Object.keys(QB_CLASSES).length} QuickBooks classes, ${Object.keys(PAYMENT_RAILS).length} payment rails verified).`);
