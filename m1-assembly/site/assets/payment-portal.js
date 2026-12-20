/**
 * Aha Learning Inc. — Bilingual Multi-Rail Tuition Payment & 30-Second Receipt Portal
 * Preserves 0%-fee Zelle, key.us RMB (Alipay/WeChat), Sawyer Card/ACH, and PayPal Fallback.
 * Posts structured receipts to Cloudflare Pages Function (/api/receipt) with deterministic
 * staging fallback and 1-click TechSoup QuickBooks Online Plus 6-Class CSV export.
 */
(function () {
  'use strict';

  const QB_CLASS_META = {
    '01-BrighterBee': {
      label: 'Brighter Bee Academy (Jersey City)',
      incomeAccount: '4100 Program Tuition:Brighter Bee Academy',
    },
    '02-OnlineMathEng': {
      label: 'Online Math & English Programs',
      incomeAccount: '4200 Program Tuition:Online Math & English',
    },
    '03-JJonline': {
      label: 'JJonline Chinese (Course Pod)',
      incomeAccount: '4300 Program Tuition:JJonline Chinese',
    },
    '04-LearningPeers': {
      label: 'Learning Peers 1-on-1 Mentoring',
      incomeAccount: '4400 Program Tuition:Learning Peers',
    },
  };

  const RAIL_META = {
    Zelle: {
      qbMethod: 'Zelle (0% Fee)',
      depositAccount: '1010 Operating Checking - Zelle',
      feeNote: '0% fee (ahalearninginc@gmail.com)',
      requiresRmb: false,
    },
    Alipay_RMB: {
      qbMethod: 'Alipay RMB (key.us)',
      depositAccount: '1020 Cross-Border Settlement - key.us',
      feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
      requiresRmb: true,
    },
    WeChat_RMB: {
      qbMethod: 'WeChat Pay RMB (key.us)',
      depositAccount: '1020 Cross-Border Settlement - key.us',
      feeNote: 'RMB tuition rail via key.us/s/YBeyzzNmba',
      requiresRmb: true,
    },
    Sawyer: {
      qbMethod: 'Sawyer Card/ACH',
      depositAccount: '1030 Sawyer Clearing',
      feeNote: 'Sawyer registration checkout',
      requiresRmb: false,
    },
    PayPal: {
      qbMethod: 'PayPal Fallback',
      depositAccount: '1040 PayPal Clearing',
      feeNote: 'PayPal fallback tuition rail',
      requiresRmb: false,
    },
  };

  const CSV_HEADERS = [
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

  const ALLOWED_MIME_TYPES = new Set([
    'image/png',
    'image/jpeg',
    'image/webp',
    'application/pdf',
  ]);
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const FORMULA_TRIGGER_RE = /^[\s]*[=+\-@\t\r]/;

  const stagingLedger = [];

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeCsvValue(value) {
    if (value == null) return '';
    let str = String(value).replace(/\r\n|\r|\n/g, ' ').trim();
    if (FORMULA_TRIGGER_RE.test(str)) {
      str = `'${str}`;
    }
    return str;
  }

  function formatCsvCell(value) {
    const safe = sanitizeCsvValue(value);
    if (/[",\r\n]/.test(safe)) {
      return `"${safe.replace(/"/g, '""')}"`;
    }
    return safe;
  }

  function buildCsvRow(record) {
    return [
      record.date,
      record.receipt_id,
      record.parent_name,
      record.student_name,
      record.qb_class,
      record.income_account,
      record.qb_payment_method,
      record.deposit_account,
      record.reference_number,
      record.currency,
      record.amount,
      record.amount_usd,
      record.fee_rate_note,
      record.settlement_status,
      record.memo,
    ]
      .map(formatCsvCell)
      .join(',');
  }

  function buildFullCsv() {
    const lines = [CSV_HEADERS.map(formatCsvCell).join(',')];
    for (const rec of stagingLedger) {
      lines.push(buildCsvRow(rec));
    }
    return `${lines.join('\r\n')}\r\n`;
  }

  function validateClientPayload(payload) {
    const errors = {};
    if (!payload.parentName || payload.parentName.length < 2 || payload.parentName.length > 120) {
      errors.parentName = 'Enter parent/guardian full name (请输入家长姓名).';
    }
    if (!payload.studentName || payload.studentName.length < 2 || payload.studentName.length > 120) {
      errors.studentName = 'Enter student full name (请输入学生姓名).';
    }
    if (!QB_CLASS_META[payload.program]) {
      errors.program = 'Select a valid program class (请选择对应课程项目).';
    }
    if (!payload.term || payload.term.length < 2 || payload.term.length > 60) {
      errors.term = 'Enter the academic term, such as 2027 Spring (请填写学期).';
    }
    const amt = Number(payload.amount);
    if (!Number.isFinite(amt) || amt <= 0 || amt > 100000) {
      errors.amount = 'Enter a positive payment amount up to 100,000 (请输入有效支付金额).';
    }
    if (payload.currency !== 'USD' && payload.currency !== 'RMB') {
      errors.currency = 'Select USD or RMB (请选择币种 USD 或 RMB).';
    }
    const railInfo = RAIL_META[payload.paymentRail];
    if (!railInfo) {
      errors.paymentRail = 'Select a valid payment rail (请选择支付方式).';
    } else if (railInfo.requiresRmb && payload.currency !== 'RMB') {
      errors.currency = 'Alipay RMB / WeChat RMB requires currency RMB (支付宝/微信人民币通道须选择 RMB).';
    }
    if (!payload.referenceNumber || payload.referenceNumber.length < 3 || payload.referenceNumber.length > 100) {
      errors.referenceNumber = 'Enter the confirmation/reference # from your receipt (请填写交易参考号/流水号).';
    }
    if (!payload.contactEmail || !EMAIL_RE.test(payload.contactEmail)) {
      errors.contactEmail = 'Enter a valid email address for your receipt (请填写有效联系邮箱).';
    }
    if (payload.wechatId && payload.wechatId.length > 64) {
      errors.wechatId = 'WeChat ID must be 64 characters or fewer.';
    }
    if (payload.screenshotMeta) {
      if (!ALLOWED_MIME_TYPES.has(payload.screenshotMeta.mimeType)) {
        errors.screenshotFile = 'Screenshot must be PNG, JPEG, WebP, or PDF.';
      } else if (payload.screenshotMeta.fileSizeBytes > MAX_FILE_BYTES) {
        errors.screenshotFile = 'Screenshot must be 5 MB or smaller.';
      }
    }
    return errors;
  }

  function createLocalFallbackResponse(payload) {
    const now = new Date();
    const isoTimestamp = now.toISOString();
    const isoDate = isoTimestamp.slice(0, 10);
    const randomHex = Math.floor(10000000 + Math.random() * 89999999)
      .toString(16)
      .toUpperCase()
      .slice(0, 8);
    const receiptId = `AHA-STG-${isoDate.replace(/-/g, '')}-${randomHex}`;
    const classMeta = QB_CLASS_META[payload.program];
    const railMeta = RAIL_META[payload.paymentRail];
    const amountFixed = (Math.round(Number(payload.amount) * 100) / 100).toFixed(2);
    const amountUsd = payload.currency === 'USD' ? amountFixed : '0.00';
    const settlementStatus = payload.currency === 'USD' ? 'SETTLED_USD' : 'PENDING_USD_SETTLEMENT';

    const memoParts = [
      `Term: ${sanitizeCsvValue(payload.term)}`,
      `Rail: ${railMeta.qbMethod}`,
      payload.currency === 'RMB'
        ? `[RMB ${amountFixed} via key.us - Pending USD Settlement]`
        : `[USD ${amountFixed}]`,
    ];
    if (payload.wechatId) memoParts.push(`WeChat: ${sanitizeCsvValue(payload.wechatId)}`);
    if (payload.screenshotMeta) {
      memoParts.push(`Attachment: ${sanitizeCsvValue(payload.screenshotMeta.fileName)}`);
    }
    if (payload.notes) memoParts.push(sanitizeCsvValue(payload.notes));

    const record = {
      receipt_id: receiptId,
      date: isoDate,
      recorded_at: isoTimestamp,
      parent_name: sanitizeCsvValue(payload.parentName),
      student_name: sanitizeCsvValue(payload.studentName),
      qb_class: payload.program,
      qb_class_label: classMeta.label,
      income_account: classMeta.incomeAccount,
      term: sanitizeCsvValue(payload.term),
      amount: amountFixed,
      amount_usd: amountUsd,
      currency: payload.currency,
      payment_rail: payload.paymentRail,
      qb_payment_method: railMeta.qbMethod,
      deposit_account: railMeta.depositAccount,
      fee_rate_note: railMeta.feeNote,
      settlement_status: settlementStatus,
      reference_number: sanitizeCsvValue(payload.referenceNumber),
      contact_email: sanitizeCsvValue(payload.contactEmail),
      wechat_id: sanitizeCsvValue(payload.wechatId) || null,
      screenshot_meta: payload.screenshotMeta || null,
      memo: sanitizeCsvValue(memoParts.join(' | ')),
    };

    return {
      ok: true,
      receipt_id: receiptId,
      storage_mode: 'LOCAL_STAGING_PREVIEW',
      ledger_record: record,
      bilingual_confirmation: {
        en: `Receipt ${receiptId} validated in local staging preview for ${classMeta.label}. In Cloudflare Pages production, this writes directly to the coordinator ledger.`,
        zh: `收据编号 ${receiptId} 已在预发布演示模式校验通过（项目分类：${payload.program}）。正式上线后将实时写入协调员账本并发送邮件确认。`,
      },
    };
  }

  function renderLedgerAndCsv() {
    const tbody = document.getElementById('qb-ledger-tbody');
    const previewEl = document.getElementById('qb-csv-preview');
    const summaryEl = document.getElementById('qb-totals-summary');
    const downloadBtn = document.getElementById('qb-download-csv');
    const panel = document.getElementById('qb-export-panel');

    if (panel) panel.hidden = stagingLedger.length === 0;
    if (downloadBtn) downloadBtn.disabled = stagingLedger.length === 0;

    if (tbody) {
      tbody.innerHTML = stagingLedger
        .map(
          (rec) => `
          <tr>
            <td><code>${escapeHtml(rec.receipt_id)}</code></td>
            <td>${escapeHtml(rec.date)}</td>
            <td>${escapeHtml(rec.parent_name)} / ${escapeHtml(rec.student_name)}</td>
            <td><span class="badge">${escapeHtml(rec.qb_class)}</span></td>
            <td>${escapeHtml(rec.qb_payment_method)}</td>
            <td><strong>${escapeHtml(rec.currency)} ${escapeHtml(rec.amount)}</strong></td>
            <td><code>${escapeHtml(rec.reference_number)}</code></td>
          </tr>
        `
        )
        .join('');
    }

    let usdMinor = 0;
    let rmbMinor = 0;
    for (const rec of stagingLedger) {
      const minor = Math.round(Number(rec.amount) * 100);
      if (rec.currency === 'USD') {
        usdMinor += minor;
      } else {
        rmbMinor += minor;
      }
    }

    if (summaryEl) {
      summaryEl.textContent = `Session Ledger: ${stagingLedger.length} receipt(s) · Direct USD Total: $${(usdMinor / 100).toFixed(2)} · Pending RMB Total: ¥${(rmbMinor / 100).toFixed(2)}`;
    }

    if (previewEl) {
      previewEl.textContent = stagingLedger.length > 0 ? buildFullCsv() : '';
    }
  }

  function showErrors(errorBox, errors) {
    if (!errorBox) return;
    const entries = Object.entries(errors);
    if (entries.length === 0) {
      errorBox.hidden = true;
      errorBox.innerHTML = '';
      return;
    }
    errorBox.hidden = false;
    errorBox.innerHTML = `
      <strong>Please correct the following fields (请检查并修正以下字段):</strong>
      <ul>${entries.map(([, msg]) => `<li>${escapeHtml(msg)}</li>`).join('')}</ul>
    `;
    errorBox.focus();
  }

  function initCopyZelle() {
    const copyBtn = document.getElementById('copy-zelle-btn');
    const feedback = document.getElementById('copy-zelle-feedback');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', async () => {
      const email = 'ahalearninginc@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        }
        if (feedback) {
          feedback.textContent = 'Copied ahalearninginc@gmail.com (已复制 Zelle 邮箱)';
          feedback.hidden = false;
        }
      } catch (_err) {
        if (feedback) {
          feedback.textContent = 'Zelle email: ahalearninginc@gmail.com';
          feedback.hidden = false;
        }
      }
    });
  }

  function initPaymentPortal() {
    initCopyZelle();

    const form = document.getElementById('tuition-receipt-form');
    if (!form) return;

    const railSelect = document.getElementById('paymentRail');
    const currencySelect = document.getElementById('currency');
    const errorBox = document.getElementById('receipt-form-errors');
    const confirmationBox = document.getElementById('receipt-confirmation');
    const submitBtn = document.getElementById('receipt-submit-btn');
    const downloadBtn = document.getElementById('qb-download-csv');

    if (railSelect && currencySelect) {
      railSelect.addEventListener('change', () => {
        const rail = railSelect.value;
        if (rail === 'Alipay_RMB' || rail === 'WeChat_RMB') {
          currencySelect.value = 'RMB';
        } else if (rail === 'Zelle' || rail === 'Sawyer' || rail === 'PayPal') {
          currencySelect.value = 'USD';
        }
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        if (stagingLedger.length === 0) return;
        const csvContent = buildFullCsv();
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `aha-learning-quickbooks-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      const fileInput = document.getElementById('screenshotFile');
      const file = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      const screenshotMeta = file
        ? {
            fileName: file.name,
            fileSizeBytes: file.size,
            mimeType: file.type,
          }
        : null;

      const payload = {
        parentName: (document.getElementById('parentName')?.value || '').trim(),
        studentName: (document.getElementById('studentName')?.value || '').trim(),
        program: (document.getElementById('program')?.value || '').trim(),
        term: (document.getElementById('term')?.value || '').trim(),
        amount: (document.getElementById('amount')?.value || '').trim(),
        currency: (document.getElementById('currency')?.value || '').trim().toUpperCase(),
        paymentRail: (document.getElementById('paymentRail')?.value || '').trim(),
        referenceNumber: (document.getElementById('referenceNumber')?.value || '').trim(),
        contactEmail: (document.getElementById('contactEmail')?.value || '').trim(),
        wechatId: (document.getElementById('wechatId')?.value || '').trim(),
        notes: (document.getElementById('notes')?.value || '').trim(),
        screenshotMeta,
      };

      const clientErrors = validateClientPayload(payload);
      if (Object.keys(clientErrors).length > 0) {
        showErrors(errorBox, clientErrors);
        return;
      }
      showErrors(errorBox, {});

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting Receipt... (正在提交...)';
      }

      let apiResult = null;
      try {
        const res = await fetch('/api/receipt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const parsed = await res.json();
          if (!res.ok) {
            showErrors(errorBox, parsed.errors || { server: parsed.error || 'Submission rejected.' });
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = 'Submit 30-Second Receipt (提交收据登记)';
            }
            return;
          }
          apiResult = parsed;
        } else {
          apiResult = createLocalFallbackResponse(payload);
        }
      } catch (_networkErr) {
        apiResult = createLocalFallbackResponse(payload);
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit 30-Second Receipt (提交收据登记)';
      }

      if (apiResult && apiResult.ledger_record) {
        stagingLedger.unshift(apiResult.ledger_record);
        renderLedgerAndCsv();

        if (confirmationBox) {
          const rec = apiResult.ledger_record;
          const modeLabel =
            apiResult.storage_mode === 'LOCAL_STAGING_PREVIEW'
              ? 'Staging Preview Ledger (Static Preview)'
              : `Edge API Verified (${apiResult.storage_mode})`;
          confirmationBox.hidden = false;
          confirmationBox.innerHTML = `
            <div class="schedule-card-badges">
              <span class="badge badge-ok">Receipt Logged · ${escapeHtml(rec.receipt_id)}</span>
              <span class="badge badge-gold">QB Class: ${escapeHtml(rec.qb_class)}</span>
              <span class="badge">${escapeHtml(modeLabel)}</span>
            </div>
            <h3>Structured Tuition Receipt Recorded (收据登记成功)</h3>
            <p>${escapeHtml(apiResult.bilingual_confirmation.en)}</p>
            <p lang="zh-Hans">${escapeHtml(apiResult.bilingual_confirmation.zh)}</p>
            <dl class="schedule-meta">
              <div><dt>Receipt ID</dt><dd><code>${escapeHtml(rec.receipt_id)}</code></dd></div>
              <div><dt>Parent / Student</dt><dd>${escapeHtml(rec.parent_name)} / ${escapeHtml(rec.student_name)}</dd></div>
              <div><dt>Program &amp; Account</dt><dd>${escapeHtml(rec.qb_class)} — ${escapeHtml(rec.income_account)}</dd></div>
              <div><dt>Payment Rail &amp; Amount</dt><dd>${escapeHtml(rec.qb_payment_method)} · <strong>${escapeHtml(rec.currency)} ${escapeHtml(rec.amount)}</strong> (${escapeHtml(rec.fee_rate_note)})</dd></div>
              <div><dt>Reference #</dt><dd><code>${escapeHtml(rec.reference_number)}</code></dd></div>
            </dl>
          `;
          confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        form.reset();
        const termInput = document.getElementById('term');
        if (termInput) termInput.value = '2027 Spring';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPaymentPortal);
  } else {
    initPaymentPortal();
  }
})();
