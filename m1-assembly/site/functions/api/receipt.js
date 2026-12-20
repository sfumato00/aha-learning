/**
 * Cloudflare Pages Function: POST /api/receipt
 * Aha Learning Inc. — 30-Second Structured Multi-Rail Tuition Receipt Endpoint
 *
 * Validates parent tuition receipt submissions (Zelle, Alipay RMB, WeChat RMB,
 * Sawyer, PayPal), sanitizes CSV formula-injection payloads, maps to the 6-Class
 * TechSoup QuickBooks Online Plus taxonomy, and returns a structured ledger record.
 */

const QB_CLASS_MAP = Object.freeze({
  '01-BrighterBee': {
    label: 'Brighter Bee Academy (Jersey City)',
    incomeAccount: '4100 Program Tuition:Brighter Bee Academy',
    isCharitableDonation: false,
  },
  '02-OnlineMathEng': {
    label: 'Online Math & English Programs',
    incomeAccount: '4200 Program Tuition:Online Math & English',
    isCharitableDonation: false,
  },
  '03-JJonline': {
    label: 'JJonline Chinese (Course Pod)',
    incomeAccount: '4300 Program Tuition:JJonline Chinese',
    isCharitableDonation: false,
  },
  '04-LearningPeers': {
    label: 'Learning Peers 1-on-1 Mentoring',
    incomeAccount: '4400 Program Tuition:Learning Peers',
    isCharitableDonation: false,
  },
  '05-UnrestrictedDonations': {
    label: 'Unrestricted 501(c)(3) Donations',
    incomeAccount: '4500 Contributions:Unrestricted Donations',
    isCharitableDonation: true,
  },
  '06-RestrictedGrants': {
    label: 'Restricted Institutional Grants',
    incomeAccount: '4600 Contributions:Restricted Grants',
    isCharitableDonation: true,
  },
});

const PAYMENT_RAIL_MAP = Object.freeze({
  Zelle: {
    qbMethod: 'Zelle (0% Fee)',
    depositAccount: '1010 Operating Checking - Zelle',
    feeNote: '0% fee (ahalearninginc@gmail.com)',
    allowedForDonations: true,
    requiresRmb: false,
  },
  Alipay_RMB: {
    qbMethod: 'Alipay RMB (key.us)',
    depositAccount: '1020 Cross-Border Settlement - key.us',
    feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
    allowedForDonations: false,
    requiresRmb: true,
  },
  WeChat_RMB: {
    qbMethod: 'WeChat Pay RMB (key.us)',
    depositAccount: '1020 Cross-Border Settlement - key.us',
    feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
    allowedForDonations: false,
    requiresRmb: true,
  },
  Sawyer: {
    qbMethod: 'Sawyer Card/ACH',
    depositAccount: '1030 Sawyer Clearing',
    feeNote: 'Sawyer registration checkout',
    allowedForDonations: false,
    requiresRmb: false,
  },
  PayPal: {
    qbMethod: 'PayPal Fallback',
    depositAccount: '1040 PayPal Clearing',
    feeNote: 'PayPal fallback tuition rail',
    allowedForDonations: true,
    requiresRmb: false,
  },
});

const ALLOWED_CURRENCIES = new Set(['USD', 'RMB']);
const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);
const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FORMULA_TRIGGER_RE = /^[\s]*[=+\-@\t\r]/;

const QB_CSV_HEADERS = [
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
];

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function sanitizeCsvField(value) {
  if (value == null) return '';
  let str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
  if (FORMULA_TRIGGER_RE.test(str)) {
    str = `'${str}`;
  }
  return str;
}

function formatCsvCell(value) {
  const safe = sanitizeCsvField(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function generateReceiptId(isoDate) {
  const compactDate = isoDate.replace(/-/g, '');
  let suffix = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  } else {
    suffix = Math.random().toString(16).slice(2, 10).toUpperCase();
  }
  return `AHA-RCPT-${compactDate}-${suffix}`;
}

export function validateReceiptPayload(payload) {
  const errors = {};
  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: { body: 'Request body must be a valid JSON object.' } };
  }

  const parentName = String(payload.parentName || '').trim();
  if (parentName.length < 2 || parentName.length > 120) {
    errors.parentName = 'Parent/Guardian name must be between 2 and 120 characters.';
  }

  const studentName = String(payload.studentName || '').trim();
  if (studentName.length < 2 || studentName.length > 120) {
    errors.studentName = 'Student name must be between 2 and 120 characters.';
  }

  const program = String(payload.program || '').trim();
  const classMeta = QB_CLASS_MAP[program];
  if (!classMeta) {
    errors.program = `Program must be a valid TechSoup QuickBooks Class (${Object.keys(QB_CLASS_MAP).join(', ')}).`;
  }

  const term = String(payload.term || '').trim();
  if (term.length < 2 || term.length > 60) {
    errors.term = 'Term is required (e.g., 2027 Spring).';
  }

  const rawAmount = Number(payload.amount);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0 || rawAmount > 100000) {
    errors.amount = 'Amount must be a valid positive number up to 100,000.';
  }

  const currency = String(payload.currency || '').trim().toUpperCase();
  if (!ALLOWED_CURRENCIES.has(currency)) {
    errors.currency = 'Currency must be USD or RMB.';
  }

  const paymentRail = String(payload.paymentRail || '').trim();
  const railMeta = PAYMENT_RAIL_MAP[paymentRail];
  if (!railMeta) {
    errors.paymentRail = `Payment rail must be one of: ${Object.keys(PAYMENT_RAIL_MAP).join(', ')}.`;
  }

  if (classMeta && railMeta && classMeta.isCharitableDonation && !railMeta.allowedForDonations) {
    errors.paymentRail =
      'Compliance Rule: WeChat Pay and Alipay RMB are prohibited for tax-deductible charitable donations. Use /donate (Zeffy).';
  }

  if (railMeta && railMeta.requiresRmb && currency !== 'RMB') {
    errors.currency = `${paymentRail} requires RMB currency.`;
  }

  const referenceNumber = String(payload.referenceNumber || '').trim();
  if (referenceNumber.length < 3 || referenceNumber.length > 100) {
    errors.referenceNumber = 'Transaction/confirmation reference number must be 3–100 characters.';
  }

  const contactEmail = String(payload.contactEmail || '').trim();
  if (!EMAIL_RE.test(contactEmail) || contactEmail.length > 160) {
    errors.contactEmail = 'Please provide a valid parent contact email address.';
  }

  const wechatId = String(payload.wechatId || '').trim();
  if (wechatId.length > 64) {
    errors.wechatId = 'WeChat ID must be 64 characters or fewer.';
  }

  const notes = String(payload.notes || '').trim();
  if (notes.length > 300) {
    errors.notes = 'Notes must be 300 characters or fewer.';
  }

  let screenshotMeta = null;
  if (payload.screenshotMeta != null) {
    if (typeof payload.screenshotMeta !== 'object') {
      errors.screenshotMeta = 'Screenshot metadata must be an object.';
    } else {
      const fileName = String(payload.screenshotMeta.fileName || '').trim().slice(0, 140);
      const mimeType = String(payload.screenshotMeta.mimeType || '').trim().toLowerCase();
      const fileSizeBytes = Number(payload.screenshotMeta.fileSizeBytes);
      if (fileName) {
        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          errors.screenshotMeta = 'Screenshot must be PNG, JPEG, WebP, or PDF.';
        } else if (!Number.isFinite(fileSizeBytes) || fileSizeBytes <= 0 || fileSizeBytes > MAX_SCREENSHOT_BYTES) {
          errors.screenshotMeta = 'Screenshot file size must be between 1 byte and 5 MB.';
        } else {
          screenshotMeta = {
            fileName: sanitizeCsvField(fileName),
            mimeType,
            fileSizeBytes: Math.round(fileSizeBytes),
          };
        }
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const amountRounded = (Math.round(rawAmount * 100) / 100).toFixed(2);
  const amountUsd = currency === 'USD' ? amountRounded : '0.00';
  const settlementStatus = currency === 'USD' ? 'SETTLED_USD' : 'PENDING_USD_SETTLEMENT';

  return {
    valid: true,
    normalized: {
      parentName: sanitizeCsvField(parentName),
      studentName: sanitizeCsvField(studentName),
      program,
      classLabel: classMeta.label,
      incomeAccount: classMeta.incomeAccount,
      term: sanitizeCsvField(term),
      amount: amountRounded,
      amountUsd,
      currency,
      paymentRail,
      qbMethod: railMeta.qbMethod,
      depositAccount: railMeta.depositAccount,
      feeNote: railMeta.feeNote,
      settlementStatus,
      referenceNumber: sanitizeCsvField(referenceNumber),
      contactEmail: sanitizeCsvField(contactEmail),
      wechatId: sanitizeCsvField(wechatId),
      notes: sanitizeCsvField(notes),
      screenshotMeta,
    },
  };
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
      'Cache-Control': 'no-store',
    },
  });
}

export async function onRequestGet() {
  return jsonResponse(
    {
      ok: false,
      error: 'Method Not Allowed. Submit structured tuition receipts via POST /api/receipt.',
      allowed_methods: ['POST'],
    },
    405
  );
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let payload;
  try {
    payload = await request.json();
  } catch (_err) {
    return jsonResponse(
      {
        ok: false,
        error: 'Invalid JSON request payload.',
      },
      400
    );
  }

  const result = validateReceiptPayload(payload);
  if (!result.valid) {
    return jsonResponse(
      {
        ok: false,
        error: 'Validation failed. Please correct highlighted fields.',
        errors: result.errors,
      },
      400
    );
  }

  const now = new Date();
  const isoTimestamp = now.toISOString();
  const isoDate = isoTimestamp.slice(0, 10);
  const receiptId = generateReceiptId(isoDate);
  const rec = result.normalized;

  const memoParts = [
    `Term: ${rec.term}`,
    `Rail: ${rec.qbMethod}`,
    rec.currency === 'RMB'
      ? `[RMB ${rec.amount} via key.us - Pending USD Settlement]`
      : `[USD ${rec.amount}]`,
  ];
  if (rec.wechatId) memoParts.push(`WeChat: ${rec.wechatId}`);
  if (rec.screenshotMeta) memoParts.push(`Attachment: ${rec.screenshotMeta.fileName}`);
  if (rec.notes) memoParts.push(rec.notes);
  const memo = sanitizeCsvField(memoParts.join(' | '));

  const ledgerRecord = {
    receipt_id: receiptId,
    date: isoDate,
    recorded_at: isoTimestamp,
    parent_name: rec.parentName,
    student_name: rec.studentName,
    qb_class: rec.program,
    qb_class_label: rec.classLabel,
    income_account: rec.incomeAccount,
    term: rec.term,
    amount: rec.amount,
    amount_usd: rec.amountUsd,
    currency: rec.currency,
    payment_rail: rec.paymentRail,
    qb_payment_method: rec.qbMethod,
    deposit_account: rec.depositAccount,
    fee_rate_note: rec.feeNote,
    settlement_status: rec.settlementStatus,
    reference_number: rec.referenceNumber,
    contact_email: rec.contactEmail,
    wechat_id: rec.wechatId || null,
    screenshot_meta: rec.screenshotMeta,
    memo,
  };

  const qbCsvHeader = QB_CSV_HEADERS.map(formatCsvCell).join(',');
  const qbCsvRow = [
    ledgerRecord.date,
    ledgerRecord.receipt_id,
    ledgerRecord.parent_name,
    ledgerRecord.student_name,
    ledgerRecord.qb_class,
    ledgerRecord.income_account,
    ledgerRecord.qb_payment_method,
    ledgerRecord.deposit_account,
    ledgerRecord.reference_number,
    ledgerRecord.currency,
    ledgerRecord.amount,
    ledgerRecord.amount_usd,
    ledgerRecord.fee_rate_note,
    ledgerRecord.settlement_status,
    ledgerRecord.memo,
  ]
    .map(formatCsvCell)
    .join(',');

  let storageMode = 'STAGING_STATELESS_PREVIEW';
  if (env && env.RECEIPT_LEDGER_KV && typeof env.RECEIPT_LEDGER_KV.put === 'function') {
    await env.RECEIPT_LEDGER_KV.put(`receipt:${receiptId}`, JSON.stringify(ledgerRecord));
    storageMode = 'CLOUDFLARE_KV_PERSISTED';
  }

  // Structured non-PII operational log for Cloudflare Workers Observability
  console.log(
    JSON.stringify({
      event: 'tuition_receipt_logged',
      receipt_id: receiptId,
      qb_class: ledgerRecord.qb_class,
      payment_rail: ledgerRecord.payment_rail,
      currency: ledgerRecord.currency,
      amount: ledgerRecord.amount,
      storage_mode: storageMode,
    })
  );

  return jsonResponse(
    {
      ok: true,
      receipt_id: receiptId,
      recorded_at: isoTimestamp,
      gate_status: 'STAGING_PENDING_H2_OWNER_BINDING',
      storage_mode: storageMode,
      ledger_record: ledgerRecord,
      qb_csv_header: qbCsvHeader,
      qb_csv_row: qbCsvRow,
      bilingual_confirmation: {
        en: `Receipt ${receiptId} received for ${ledgerRecord.qb_class_label}. Our coordinator will verify settlement and email confirmation to ${ledgerRecord.contact_email}.`,
        zh: `收据编号 ${receiptId} 已成功登记（项目分类：${ledgerRecord.qb_class}）。协调员核对银行到账后将通过邮箱 ${ledgerRecord.contact_email} 发送正式确认。`,
      },
    },
    201
  );
}
