# Brighter Bee Academy: Acuity Scheduling → Sawyer Parallel-Run & Retirement Playbook
# Brighter Bee 泽西市校区：Acuity 并行切换至 Sawyer 与安全退订操作手册

**Document Owner:** Operations Coordinator & Finance / Treasurer (Aha Learning Inc.)  
**Decision Contract Dependencies:** `D-ARCH-001` (Mode B Zero-Tracker Handoff), `D-FIN-001` (HARD STOP GATE H2), `D-OPS-001` (HARD STOP GATE H4)  
**Target Campus:** Brighter Bee Academy — 251 Washington Street, Jersey City, NJ 07302  
**Annual Recurring Cost Eliminated:** **$324/year** (Acuity Scheduling subscription retired after 100% single-cohort reconciliation)  
**Canonical Support Email:** `Info@ahalearninginc.org`

---

## 1. Strategic Objective & Defect Remediation Scope（切换目标与现网问题清零）

Brighter Bee Academy previously operated on Classic Wix + Acuity Scheduling (`brighterbeeacad.as.me`) while Aha Learning Inc. simultaneously paid for **Sawyer for Business** (`hisawyer.com/aha-learning-inc`, `location_id: 47110`). Consolidating Brighter Bee into our existing Sawyer account eliminates **$324/yr** in redundant SaaS fees and resolves four documented conversion and operational defects:

1. **Replaces Non-Clickable Static JPEG `/register` Page:** Parents enrolling in high-ticket Jersey City classes (`$692.38–$2,224.82/sem`) now browse live zero-tracker cards rendered from `site/data/schedules.json` with instant Parent/Guardian Sawyer handoff.
2. **Automates the 10% Sibling Discount:** Configures Sawyer's native multi-child household discount rule (`AUTO_SIBLING_10_PCT_SAWYER`), eliminating manual coordinator email back-and-forth for promo codes.
3. **Fixes Camp Date Mislabeling:** Explicitly separates verified **Spring Break 2027** camp dates (`$57–$113.60/day` + `$12.36/hr` extended care) from historical December 2026 winter holiday sessions.
4. **Cleans Brand Contact Hygiene:** Standardizes all parent and recruiting inquiries on canonical contact channels (`Info@ahalearninginc.org` for umbrella administration), eliminating legacy typo career domains.

> **中文摘要：** 将泽西市 Brighter Bee 校区（251 Washington St）全部线下单科班、双科/三科联报、一对一小提琴、$30 试听课及 2027 春/夏令营迁入机构已采购的 Sawyer 平台，保留 Acuity 并行运行 **1 个完整招生批次**并实现 100% 账实核平后正式取消 Acuity（年省 **$324**），彻底告别静态 JPEG 课表图与手工发邮件索取 10% 兄弟姐妹折扣码的低效流程。

---

## 2. Pre-Flight Configuration Checklist（并行启动前配置清单）

Complete every item below **before** announcing the Sawyer enrollment flow to Brighter Bee families:

- [ ] **Create Physical Location in Sawyer:** Add `Brighter Bee Academy — 251 Washington Street, Jersey City, NJ 07302` under Aha Learning Inc.'s existing Sawyer account (`hisawyer.com/aha-learning-inc`), tagged `brighter-bee`.
- [ ] **Load Complete Brighter Bee Catalog (`brighter-bee-sawyer-catalog.csv`):**
  - Single Class Tier A (`$692.38/sem`) & Tier B (`$741.81/sem`)
  - 2-Class Semester Bundle (`$1,433.88–$1,483.32/sem`)
  - 3-Class Semester Bundle (`$2,175.39–$2,224.82/sem`)
  - Private Violin 1-on-1 (`$1,236.15/sem`)
  - Single Trial Class (`$30.00/session`)
  - 2027 Spring Break Camp (`$57.00` half-day / `$113.60` full-day) — **verify March–April 2027 dates only**
  - 2027 Summer Discovery Camp (`$57.00` half-day / `$113.60` full-day)
  - Extended Care Add-On (`$12.36/hr`)
- [ ] **Enable Native 10% Sibling Discount Rule:** Configure Sawyer automatic sibling discount (`10%`) across eligible Brighter Bee semester classes, bundles, private violin, and 2027 camps (excluding `$30` trials and hourly extended care). Run a live 2-child test cart to confirm exact 10% deduction without entering any manual code.
- [ ] **Verify NJDPA A5328 Mode B Isolation (`D-ARCH-001`):** Confirm **zero** raw `hisawyer.com` iframes are embedded on `ahalearninginc.org` or `brighterbeeacad.com`. Every registration CTA must open the Parent/Guardian-Only External Checkout Handoff Modal first.
- [ ] **Bind Gate H2 & QuickBooks Mapping (`01-BrighterBee`):** Run a `$1` or refundable test checkout on Sawyer and verify export into TechSoup QuickBooks Online Plus under Class `01-BrighterBee` (`4100 Program Tuition:Brighter Bee Academy`).
- [ ] **Preserve Zero-Fee Zelle & RMB Options:** Verify families paying Brighter Bee tuition via 0%-fee Zelle (`ahalearninginc@gmail.com`) or `key.us` RMB (`https://key.us/s/YBeyzzNmba`) can log their receipt on `/payment` mapped to `01-BrighterBee`.

---

## 3. One-Cohort Parallel-Run Protocol（单批次零风险并行运行机制）

**Duration:** One complete Brighter Bee enrollment cohort (typically 4–6 weeks from early-bird registration open through Week 2 of semester classes).

| Operational Dimension | Primary Live Channel (Sawyer + Mode B Cards) | Parallel Safety Net (Acuity `brighterbeeacad.as.me`) |
|---|---|---|
| **New Parent Registrations** | 100% routed through interactive zero-tracker schedule cards (`/register` & Brighter Bee `/register`) → Parent/Guardian Sawyer handoff. | Existing direct links set to **Read-Only / Coordinator Fallback** (not promoted publicly, preserved for active legacy subscriptions). |
| **10% Sibling Discount** | Automatically calculated by Sawyer checkout; coordinator spot-checks every multi-child invoice weekly. | Kept only as historical pricing reference during Week 1–2 validation. |
| **PS#16 Afterschool Pickup Roster** | Exported weekly from Sawyer enrollment report (with PS#16 pickup intake question enabled). | Cross-checked against prior-term Acuity roster to verify zero missing returning students. |
| **Tuition Accounting** | Sawyer settlement report + `/payment` Zelle/RMB receipts exported via `qb_csv_exporter.mjs` → QuickBooks Class `01-BrighterBee`. | Any legacy Acuity residual payment reconciled weekly into the same `01-BrighterBee` ledger. |

### Weekly 15-Minute Coordinator Reconciliation Cadence（每周 15 分钟协调员对账流程）

1. **Monday 10:00 AM ET:** Export weekly Sawyer orders (filter Location = `Brighter Bee Academy`) and `/payment` structured receipts (`program = 01-BrighterBee`).
2. **Verify Pricing & Sibling Discounts:** Confirm all 2-Class bundles (`$1,433.88–$1,483.32`), 3-Class bundles (`$2,175.39–$2,224.82`), Violin (`$1,236.15`), `$30` trials, and camp rates (`$57`/`$113.60` + `$12.36/hr`) match published schedule totals with `$0.00` unexplained variance.
3. **Check Acuity Read-Only Log:** Confirm zero unmigrated duplicate bookings or stranded parent messages inside Acuity.
4. **Import to TechSoup QuickBooks Online Plus:** Run `qb_csv_exporter.mjs` validation and import clean CSV rows under Class `01-BrighterBee`.

---

## 4. Mandatory 100% Exit Criteria Before Cancelling Acuity（退订 Acuity 的 5 项硬性退出条件）

Acuity Scheduling **MUST NOT** be cancelled until **all five** objective exit criteria pass and are signed off under `D-OPS-001`:

1. **100% Roster Parity:** Every returning and newly enrolled Brighter Bee student for the full cohort is present in Sawyer with accurate parent emergency contact and PS#16 dismissal pickup status.
2. **$0.00 Financial Variance:** Sum of Sawyer Brighter Bee settlements + `/payment` `01-BrighterBee` Zelle/RMB receipts reconciles 100% against bank deposits in TechSoup QuickBooks Online Plus (`01-BrighterBee`).
3. **100% Automated Sibling Discount Accuracy:** Zero unresolved sibling discount discrepancies across the entire cohort without manual coordinator email promo codes.
4. **Complete Historical Data Export Archived:** Full Acuity appointment history CSV, client directory CSV, and invoice archive exported and saved in Ahalearning Inc.'s encrypted Google Workspace & 1Password Nonprofit vault (minimum 7-year nonprofit audit retention).
5. **Owner Written Sign-Off:** President Lin Chen and Operations Coordinator formally approve Acuity cancellation, logging **$324/year** recurring cost reduction in the quarterly board finance report.

---

## 5. Instant Rollback Trigger & Procedure（15 分钟应急回滚预案）

If at any point during the parallel run a Sawyer checkout miscalculates a bundle total, drops the 10% sibling discount, or blocks parent enrollment for more than 2 hours:

1. **Pause Affected Sawyer Link:** Update the affected offering status in `site/data/schedules.json` (60-second Cloudflare Pages redeploy) or temporarily direct affected Brighter Bee parents to our `/payment` 0%-fee Zelle/RMB guided checkout.
2. **Re-Open Acuity Fallback Form:** Re-enable the preserved Acuity class type inside `brighterbeeacad.as.me` within 15 minutes so zero registrations are lost.
3. **Log & Fix Root Cause:** Contact Sawyer support with order ID, correct the catalog rule, verify with a test cart, and resume normal Mode B routing.

---

## 6. Bilingual Parent Transition Announcement（家长双语切换通知范本）

### English Notice
> **Subject:** Easier Online Registration & Automatic 10% Sibling Discount at Brighter Bee Academy
>
> Dear Brighter Bee Academy Families,
>
> We have upgraded our Jersey City class and camp registration experience to make enrolling faster and simpler:
> - **Interactive Live Schedule:** Browse every single class, 2- and 3-class bundle, Private Violin session, $30 trial, and verified 2027 Spring & Summer Camp directly on `ahalearninginc.org/register`.
> - **Automatic 10% Sibling Discount:** Multi-child families no longer need to email for a manual discount code — Sawyer now applies your 10% sibling discount automatically at checkout.
> - **Zero-Fee Zelle & RMB Options Preserved:** Families who prefer paying tuition via 0%-fee Zelle (`ahalearninginc@gmail.com`) or Alipay/WeChat Pay RMB (`key.us`) can continue doing so anytime at `ahalearninginc.org/payment`.
>
> Questions about class placement or PS#16 afterschool pickup? Reply anytime to `Info@ahalearninginc.org`.
>
> Warm regards,  
> Brighter Bee Academy & Aha Learning Inc.

### 中文通知
> **主题：** Brighter Bee 泽西市校区在线报名升级：实时交互课表 + 兄弟姐妹 10% 自动折扣上线
>
> 亲爱的 Brighter Bee 家长朋友们：
>
> 为了让泽西市线下课程与 2027 春/夏令营报名更顺畅，我们已将报名入口全面升级整合至官方统一课表系统：
> - **告别静态图片课表：** 访问 `ahalearninginc.org/register` 即可直接筛选并报名单科班、双科/三科联报、一对一小提琴、$30 试听课及已核正日期的 2027 春/夏令营。
> - **10% 兄弟姐妹折扣自动生效：** 多孩家庭在 Sawyer 结账时系统将自动计算 10% 折扣，无需再单独发邮件索取优惠码。
> - **完整保留零手续费 Zelle 与人民币通道：** 习惯通过 Zelle（`ahalearninginc@gmail.com`）或支付宝/微信人民币（`key.us`）缴纳学费的家庭，可继续前往 `ahalearninginc.org/payment` 完成支付并提交 30 秒收据登记。
>
> 如需咨询分班评估或 PS#16 放学接送安排，欢迎随时联系 `Info@ahalearninginc.org`。
>
> Aha Learning Inc. & Brighter Bee Academy 教务团队敬上
