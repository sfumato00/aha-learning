/**
 * Aha Learning Inc. — TechSoup QuickBooks Online Plus ($80/yr, 40-Class) CSV Exporter
 * Supports exact 6-Class fund accounting taxonomy, RFC 4180 quoting,
 * CSV formula-injection neutralization, USD/RMB currency memo tagging,
 * and exact integer-cent sum reconciliation.
 */

export const QB_CLASSES = Object.freeze({
  '01-BrighterBee': {
    code: '01-BrighterBee',
    label: 'Brighter Bee Academy (Jersey City)',
    incomeAccount: '4100 Program Tuition:Brighter Bee Academy',
    isCharitableDonation: false,
  },
  '02-OnlineMathEng': {
    code: '02-OnlineMathEng',
    label: 'Online Math & English Programs',
    incomeAccount: '4200 Program Tuition:Online Math & English',
    isCharitableDonation: false,
  },
  '03-JJonline': {
    code: '03-JJonline',
    label: 'JJonline Chinese (Course Pod)',
    incomeAccount: '4300 Program Tuition:JJonline Chinese',
    isCharitableDonation: false,
  },
  '04-LearningPeers': {
    code: '04-LearningPeers',
    label: 'Learning Peers 1-on-1 Mentoring',
    incomeAccount: '4400 Program Tuition:Learning Peers',
    isCharitableDonation: false,
  },
  '05-UnrestrictedDonations': {
    code: '05-UnrestrictedDonations',
    label: 'Unrestricted 501(c)(3) Donations',
    incomeAccount: '4500 Contributions:Unrestricted Donations',
    isCharitableDonation: true,
  },
  '06-RestrictedGrants': {
    code: '06-RestrictedGrants',
    label: 'Restricted Institutional Grants',
    incomeAccount: '4600 Contributions:Restricted Grants',
    isCharitableDonation: true,
  },
});

export const PAYMENT_RAILS = Object.freeze({
  Zelle: {
    id: 'Zelle',
    qbMethod: 'Zelle (0% Fee)',
    depositAccount: '1010 Operating Checking - Zelle',
    feeNote: '0% fee (ahalearninginc@gmail.com)',
    allowedForDonations: true,
    isRmbRail: false,
  },
  Alipay_RMB: {
    id: 'Alipay_RMB',
    qbMethod: 'Alipay RMB (key.us)',
    depositAccount: '1020 Cross-Border Settlement - key.us',
    feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
    allowedForDonations: false,
    isRmbRail: true,
  },
  WeChat_RMB: {
    id: 'WeChat_RMB',
    qbMethod: 'WeChat Pay RMB (key.us)',
    depositAccount: '1020 Cross-Border Settlement - key.us',
    feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
    allowedForDonations: false,
    isRmbRail: true,
  },
  Sawyer: {
    id: 'Sawyer',
    qbMethod: 'Sawyer Card/ACH',
    depositAccount: '1030 Sawyer Clearing',
    feeNote: 'Sawyer registration checkout',
    allowedForDonations: false,
    isRmbRail: false,
  },
  PayPal: {
    id: 'PayPal',
    qbMethod: 'PayPal Fallback',
    depositAccount: '1040 PayPal Clearing',
    feeNote: 'PayPal fallback tuition rail',
    allowedForDonations: true,
    isRmbRail: false,
  },
  Zeffy: {
    id: 'Zeffy',
    qbMethod: 'Zeffy 501(c)(3) (0% Fee)',
    depositAccount: '1015 Zeffy Donations Clearing',
    feeNote: '0% platform fee / 0% card fee (EIN 92-2493977)',
    allowedForDonations: true,
    isRmbRail: false,
  },
  Check_DAF: {
    id: 'Check_DAF',
    qbMethod: 'Check / DAF / Grant Wire',
    depositAccount: '1010 Operating Checking',
    feeNote: '0% fee check or institutional transfer',
    allowedForDonations: true,
    isRmbRail: false,
  },
});

export const VALID_CURRENCIES = Object.freeze(['USD', 'RMB']);

export const CSV_HEADERS = Object.freeze([
  'Date',
  'ReceiptNo',
  'CustomerOrDonor',
  'StudentName',
  'Class',
  'IncomeAccount',
  'PaymentMethod',
  'DepositAccount',
  'ReferenceNo',
  'Currency',
  'OriginalAmount',
  'AmountUSD',
  'FeeRateNote',
  'SettlementStatus',
  'Memo',
]);

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const FORMULA_TRIGGER_RE = /^[\s]*[=+\-@\t\r]/;

function isValidIsoDate(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = ISO_DATE_RE.exec(dateStr.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

function toMinorUnits(amount) {
  return Math.round(Number(amount) * 100);
}

function formatMinorUnits(minorUnits) {
  return (minorUnits / 100).toFixed(2);
}

/**
 * Neutralizes CSV/spreadsheet formula injection (=, +, -, @, tab, CR)
 * and flattens embedded newlines to single spaces.
 */
export function sanitizeCsvValue(value) {
  if (value == null) return '';
  let str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (FORMULA_TRIGGER_RE.test(str)) {
    str = `'${str}`;
  }
  return str;
}

/**
 * Formats a single value as an RFC 4180 CSV field after injection sanitization.
 */
export function formatCsvCell(value) {
  const safe = sanitizeCsvValue(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Validates and normalizes a single financial ledger record before QuickBooks export.
 */
export function validateTransaction(tx, index = 0) {
  const prefix = `Transaction[${index}]`;
  if (!tx || typeof tx !== 'object') {
    throw new Error(`${prefix}: must be a non-null object`);
  }

  const receiptId = String(tx.receiptId || '').trim();
  if (!receiptId) {
    throw new Error(`${prefix}: receiptId is required`);
  }

  const date = String(tx.date || '').trim();
  if (!isValidIsoDate(date)) {
    throw new Error(`${prefix}: date must be a valid ISO YYYY-MM-DD date (got "${tx.date}")`);
  }

  const customerOrDonor = String(tx.parentName || tx.donorName || '').trim();
  if (!customerOrDonor) {
    throw new Error(`${prefix}: parentName or donorName is required`);
  }

  const qbClassCode = String(tx.qbClass || tx.program || '').trim();
  const qbClassMeta = QB_CLASSES[qbClassCode];
  if (!qbClassMeta) {
    throw new Error(
      `${prefix}: invalid QuickBooks Class "${qbClassCode}". Must be one of: ${Object.keys(QB_CLASSES).join(', ')}`
    );
  }

  const railCode = String(tx.paymentRail || '').trim();
  const railMeta = PAYMENT_RAILS[railCode];
  if (!railMeta) {
    throw new Error(
      `${prefix}: invalid paymentRail "${railCode}". Must be one of: ${Object.keys(PAYMENT_RAILS).join(', ')}`
    );
  }

  // Programmatic enforcement: WeChat Pay & Alipay RMB prohibited for tax-deductible charitable donations
  if (qbClassMeta.isCharitableDonation && !railMeta.allowedForDonations) {
    throw new Error(
      `${prefix}: COMPLIANCE_BLOCK — paymentRail "${railCode}" is prohibited for charitable class "${qbClassCode}". Use Zeffy or Check_DAF.`
    );
  }

  const currency = String(tx.currency || '').trim().toUpperCase();
  if (!VALID_CURRENCIES.includes(currency)) {
    throw new Error(`${prefix}: currency must be USD or RMB (got "${tx.currency}")`);
  }

  if (railMeta.isRmbRail && currency !== 'RMB') {
    throw new Error(`${prefix}: rail "${railCode}" requires currency "RMB"`);
  }

  const rawAmount = Number(tx.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0 || rawAmount > 1_000_000) {
    throw new Error(`${prefix}: amount must be a finite positive number <= 1000000 (got "${tx.amount}")`);
  }
  const amountMinor = toMinorUnits(rawAmount);
  if (amountMinor <= 0) {
    throw new Error(`${prefix}: amount must be at least 0.01`);
  }

  const referenceNumber = String(tx.referenceNumber || '').trim();
  if (referenceNumber.length < 3) {
    throw new Error(`${prefix}: referenceNumber must be at least 3 characters`);
  }

  let usdEquivalentMinor = 0;
  let settlementStatus = 'SETTLED_USD';
  if (currency === 'USD') {
    usdEquivalentMinor = amountMinor;
    settlementStatus = 'SETTLED_USD';
  } else if (tx.usdEquivalent != null && tx.usdEquivalent !== '') {
    const usdEq = Number(tx.usdEquivalent);
    if (!Number.isFinite(usdEq) || usdEq <= 0) {
      throw new Error(`${prefix}: usdEquivalent must be a finite positive number when provided`);
    }
    usdEquivalentMinor = toMinorUnits(usdEq);
    settlementStatus = 'SETTLED_FX_USD';
  } else {
    usdEquivalentMinor = 0;
    settlementStatus = 'PENDING_USD_SETTLEMENT';
  }

  const studentName = String(tx.studentName || (qbClassMeta.isCharitableDonation ? 'N/A (Charitable)' : '')).trim();
  const term = String(tx.term || '').trim();
  const userMemo = String(tx.memo || tx.notes || '').trim();

  const memoParts = [];
  if (term) memoParts.push(`Term: ${term}`);
  memoParts.push(`Rail: ${railMeta.qbMethod}`);
  if (currency === 'RMB') {
    if (settlementStatus === 'SETTLED_FX_USD') {
      memoParts.push(
        `[FX: RMB ${formatMinorUnits(amountMinor)} via key.us -> USD ${formatMinorUnits(usdEquivalentMinor)}]`
      );
    } else {
      memoParts.push(`[RMB ${formatMinorUnits(amountMinor)} via key.us - Pending USD Settlement]`);
    }
  } else {
    memoParts.push(`[USD ${formatMinorUnits(amountMinor)}]`);
  }
  if (userMemo) memoParts.push(userMemo);

  return {
    date,
    receiptId,
    customerOrDonor,
    studentName,
    qbClassCode,
    qbClassMeta,
    railCode,
    railMeta,
    referenceNumber,
    currency,
    amountMinor,
    usdEquivalentMinor,
    settlementStatus,
    memo: memoParts.join(' | '),
  };
}

/**
 * Exports validated transactions to TechSoup QuickBooks Online Plus importable CSV
 * along with exact integer-cent reconciliation totals by Class and Payment Rail.
 */
export function exportQuickBooksCsv(transactions, options = {}) {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    throw new Error('exportQuickBooksCsv requires a non-empty array of transactions');
  }

  const includeBom = Boolean(options.includeBom);
  const normalized = transactions.map((tx, idx) => validateTransaction(tx, idx));

  let totalDirectUsdMinor = 0;
  let totalRmbMinor = 0;
  let settledUsdFromRmbMinor = 0;
  let pendingRmbCount = 0;

  const byClassMinor = {};
  for (const code of Object.keys(QB_CLASSES)) {
    byClassMinor[code] = { count: 0, usdMinor: 0, rmbMinor: 0 };
  }

  const byRailMinor = {};
  for (const rail of Object.keys(PAYMENT_RAILS)) {
    byRailMinor[rail] = { count: 0, usdMinor: 0, rmbMinor: 0 };
  }

  const lines = [CSV_HEADERS.map(formatCsvCell).join(',')];

  for (const rec of normalized) {
    if (rec.currency === 'USD') {
      totalDirectUsdMinor += rec.amountMinor;
    } else {
      totalRmbMinor += rec.amountMinor;
      settledUsdFromRmbMinor += rec.usdEquivalentMinor;
      if (rec.settlementStatus === 'PENDING_USD_SETTLEMENT') {
        pendingRmbCount += 1;
      }
    }

    byClassMinor[rec.qbClassCode].count += 1;
    byClassMinor[rec.qbClassCode].usdMinor += rec.usdEquivalentMinor;
    if (rec.currency === 'RMB') {
      byClassMinor[rec.qbClassCode].rmbMinor += rec.amountMinor;
    }

    byRailMinor[rec.railCode].count += 1;
    byRailMinor[rec.railCode].usdMinor += rec.usdEquivalentMinor;
    if (rec.currency === 'RMB') {
      byRailMinor[rec.railCode].rmbMinor += rec.amountMinor;
    }

    const rowValues = [
      rec.date,
      rec.receiptId,
      rec.customerOrDonor,
      rec.studentName,
      rec.qbClassCode,
      rec.qbClassMeta.incomeAccount,
      rec.railMeta.qbMethod,
      rec.railMeta.depositAccount,
      rec.referenceNumber,
      rec.currency,
      formatMinorUnits(rec.amountMinor),
      formatMinorUnits(rec.usdEquivalentMinor),
      rec.railMeta.feeNote,
      rec.settlementStatus,
      rec.memo,
    ];

    lines.push(rowValues.map(formatCsvCell).join(','));
  }

  const grandTotalUsdMinor = totalDirectUsdMinor + settledUsdFromRmbMinor;
  const sumOfClassUsdMinor = Object.values(byClassMinor).reduce((acc, c) => acc + c.usdMinor, 0);
  const sumOfRailUsdMinor = Object.values(byRailMinor).reduce((acc, r) => acc + r.usdMinor, 0);
  const sumOfClassRmbMinor = Object.values(byClassMinor).reduce((acc, c) => acc + c.rmbMinor, 0);

  const reconciliationOk =
    grandTotalUsdMinor === sumOfClassUsdMinor &&
    grandTotalUsdMinor === sumOfRailUsdMinor &&
    totalRmbMinor === sumOfClassRmbMinor;

  const byClass = {};
  for (const [code, totals] of Object.entries(byClassMinor)) {
    byClass[code] = {
      count: totals.count,
      usd: formatMinorUnits(totals.usdMinor),
      rmb: formatMinorUnits(totals.rmbMinor),
    };
  }

  const byRail = {};
  for (const [rail, totals] of Object.entries(byRailMinor)) {
    byRail[rail] = {
      count: totals.count,
      usd: formatMinorUnits(totals.usdMinor),
      rmb: formatMinorUnits(totals.rmbMinor),
    };
  }

  const csvBody = lines.join('\r\n') + '\r\n';
  const csv = includeBom ? `\uFEFF${csvBody}` : csvBody;

  return {
    csv,
    rowCount: normalized.length,
    headers: CSV_HEADERS,
    summary: {
      totalDirectUsd: formatMinorUnits(totalDirectUsdMinor),
      totalRmb: formatMinorUnits(totalRmbMinor),
      settledUsdFromRmb: formatMinorUnits(settledUsdFromRmbMinor),
      grandTotalUsd: formatMinorUnits(grandTotalUsdMinor),
      pendingRmbCount,
      byClass,
      byRail,
      reconciliationOk,
    },
  };
}

/**
 * RFC 4180 compliant single-line CSV parser for verification and round-trip audits.
 */
export function parseCsvLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}
