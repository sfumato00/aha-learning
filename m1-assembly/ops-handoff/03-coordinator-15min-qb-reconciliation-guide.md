# Coordinator Weekly 15-Minute Guide: `/payment` Receipts & QuickBooks CSV Import
# 运营协调员每周 15 分钟对账指南：多通道学费收据核对与 QuickBooks 分项目一键导入

**Cadence / 固定节奏：** Every **Monday 10:00 AM ET** (Replaces 12–15 hrs/wk manual WeChat screenshot chasing!)  
**Accounting Platform / 财务软件：** **TechSoup QuickBooks Online Plus** ($80/yr nonprofit license · 40-Class limit)  
**Zero-Fee Rails Preserved / 零费率核心通道：** Zelle (`ahalearninginc@gmail.com`) · `key.us` RMB (`https://key.us/s/YBeyzzNmba`) · Zeffy (`0%` donations)

---

## The 6 Canonical QuickBooks Fund Classes（6 大标准非营利基金分类编码）

Every single dollar entering `Ahalearning Inc.` (EIN `92-2493977`) MUST map to **one** of these exact 6 Classes for clean IRS Form 990 and grant audit reporting:

| QuickBooks Class Code | Program / Fund Scope（适用项目范围） | Income Account（对应收入科目） | Allowed Rails（合规支付通道） |
|---|---|---|---|
| **`01-BrighterBee`** | Brighter Bee Academy (251 Washington St, Jersey City: classes, 2/3-class bundles, Violin, $30 trials, 2027 camps, extended care) | `4100 Program Tuition:Brighter Bee Academy` | Zelle, Sawyer, `key.us` RMB, PayPal |
| **`02-OnlineMathEng`** | Online Math (Dr. Qin / Ms. King) & Online English Writing (Mr. Jake) | `4200 Program Tuition:Online Math & English` | Zelle, Sawyer, `key.us` RMB, PayPal |
| **`03-JJonline`** | JJonline Chinese / Course Pod (Ms. Zoe: Easy Steps, 新双双 YCT/HSK, AP/IB) | `4300 Program Tuition:JJonline Chinese` | Zelle, Sawyer, `key.us` RMB, PayPal |
| **`04-LearningPeers`** | Learning Peers 1-on-1 Mentoring (Homework Hero & THE Elite Edge) | `4400 Program Tuition:Learning Peers` | Zelle, Sawyer, `key.us` RMB, PayPal |
| **`05-UnrestrictedDonations`** | General 501(c)(3) public charitable gifts (supporting storytime & scholarships) | `4500 Contributions:Unrestricted Donations` | **Zeffy ($0 fee), Check/DAF, Zelle ONLY** |
| **`06-RestrictedGrants`** | Institutional foundation grants & designated scholarship awards | `4600 Contributions:Restricted Grants` | **Check / Wire / DAF / Zeffy ONLY** |

> **CRITICAL COMPLIANCE RULE / 红线禁令：** **WeChat Pay and Alipay RMB (`key.us`) are strictly prohibited for `05-UnrestrictedDonations` and `06-RestrictedGrants`.** Our `/api/receipt` Worker and `qb_csv_exporter.mjs` automatically block any charitable RMB submission (`HTTP 400 / COMPLIANCE_BLOCK`). Direct all donors to `https://ahalearninginc.org/donate` (Zeffy 0% fee).

---

## Weekly 15-Minute Workflow (Monday 10:00 AM ET / 每周一上午 10:00 标准动作)

### Minutes 1–5: Gather Structured Submissions（收集本周结构化收据）
1. Open the **Coordinator Receipt Ledger** (fed automatically by `/payment` → Cloudflare Worker `POST /api/receipt`).
2. Pull bank & platform settlement summaries for the prior 7 days:
   - **Operating Bank Account:** Filter incoming **Zelle** credits (`AhaLearning Inc` / `ahalearninginc@gmail.com`).
   - **`key.us` Portal (`https://key.us/s/YBeyzzNmba`):** Export settled RMB → USD batch transfers.
   - **Sawyer for Business & Zeffy:** Export weekly payout summaries (Sawyer orders + Zeffy 0%-fee donor log).

### Minutes 6–10: Match References & Tag RMB FX Settlement（核对流水号与人民币结汇金额）
1. Match each parent's submitted **`ReferenceNo`** (e.g., `ZELLE-20270112-A1` or `KEYUS-ALI-88412`) against actual bank/gateway deposits.
2. **How to handle Cross-Border RMB (`Alipay_RMB` / `WeChat_RMB`):**
   - When first submitted by a parent, the record has `SettlementStatus = PENDING_USD_SETTLEMENT` and `AmountUSD = 0.00` (so QuickBooks never books phantom uncollected dollars!).
   - Once `key.us` settles USD into Aha Learning's bank account, fill in `usdEquivalent` (exact settled USD amount). The exporter automatically switches status to `SETTLED_FX_USD` and writes `[FX: RMB 5180.00 via key.us -> USD 720.55]` in the `Memo` column!
3. Email any unmatched parent directly from **`Info@ahalearninginc.org`** using their submitted `contactEmail` or optional `wechatId`.

### Minutes 11–15: Export Sanitized CSV & Import to QuickBooks（导出防注入 CSV 并一键导入）
1. Export the verified batch CSV from the `/payment` Coordinator Ledger (**"Download QuickBooks Online Plus CSV"**) or run the verified CLI exporter:
   ```bash
   node aha-learning-5yr/m1-assembly/payments-qb/test_qb_export.mjs
   ```
   *(All exported cells are automatically RFC 4180 quoted and formula-injection sanitized against `=`, `+`, `-`, `@` spreadsheet attacks, with exact integer-cent reconciliation!)*
2. Log in to **TechSoup QuickBooks Online Plus** via **1Password Nonprofit**:
   - Navigate to **Gear Icon (⚙) → Import Data → Sales Receipts / Bank Data** (or Transactions → Upload CSV).
   - Map columns: `Date`, `ReceiptNo`, `CustomerOrDonor`, `Class` (`01-BrighterBee` … `06-RestrictedGrants`), `IncomeAccount`, `PaymentMethod`, `DepositAccount`, `AmountUSD`, `Memo`.
3. **Verify `$0.00` Reconciliation Variance:** Confirm QuickBooks weekly deposit total equals `summary.grandTotalUsd` (`Total Direct USD + Settled USD from RMB`) to the exact cent.
4. Archive the weekly CSV file inside Google Workspace (`Finance / 2027 / Weekly-QB-Imports / YYYY-MM-DD.csv`) for Form 990 audit readiness.
