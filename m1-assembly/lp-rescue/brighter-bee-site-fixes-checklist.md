# Brighter Bee Academy 现网缺陷修复与平滑切换清单 / Brighter Bee Site Fixes & Acuity Parallel-Run Checklist

**文档属性 / Document Type:** 双语运维实操核对清单（Bilingual Operations & Verification Runbook — ZH + EN）  
**适用资产 / Target Asset:** `https://www.brighterbeeacad.com`（Classic Wix）+ `https://brighterbeeacad.as.me`（Acuity Scheduling）+ `https://ahalearninginc.org/brighter-bee-register`（Cloudflare Pages）  
**关联缺陷与决策 / Linked Defects & Decisions:** `DEF-010`（P0 静态 JPEG `/register` 断点）、`DEF-011`（P1 招聘邮箱错拼、`2027 Spring Camp` 错归类、手工 10% 折扣、冗余 Acuity 订阅）、`D-ARCH-001`（Mode B 零追踪课表卡片）、`D-LEGAL-001`（实体关系核验）、`D-FIN-001`、`D-OPS-001`  
**责任归属 / Owner Workstream:** `W4 (wt-lp-rescue)` 协同 `W3 (wt-sawyer-pay)` · 内部首席架构师团队（无专职 CTO 也可 30 分钟内完成）

---

## 1. 上手前置核验 / Pre-Flight Checks (5 Minutes)

- [ ] **权限入库 / 1Password Nonprofit Super-Admin Access:** 确认已在 `Ahalearning Inc.` 机构 **1Password Nonprofit** 保险库中核实 Classic Wix（`brighterbeeacad.com`）、Sawyer for Business（`location_id[]=47110`）及 Acuity（`brighterbeeacad.as.me`）超级管理员凭证。
- [ ] **门禁状态确认 / Governance Gate Check:**
  - `HARD STOP GATE H1`（`gates/h1-counsel-signoff.json`）在推送任何生产公开法律披露与 Brighter Bee 实体并账前必须获得外部持牌律师签核（`D-LEGAL-001`）。
  - `HARD STOP GATE H2`（`D-FIN-001`）在正式启用公开结账前完成 $1 真实测试订单与 QuickBooks Class `01-BrighterBee` 对账验证。
- [ ] **历史快照备份 / Pre-Edit Wix Backup:** 在 Classic Wix 后台 → *Site Actions → Duplicate Site* 创建一份只读备份副本（命名为 `brighterbeeacad-backup-YYYYMMDD`），确保任意编辑均可一键回退。

---

## 2. Classic Wix 三大 P0/P1 快速修复步骤 / Classic Wix Quick-Fix Runbook (15–25 Minutes)

### Step 2.1 修复招聘与联系邮箱拼写错误（`DEF-011` · Career Email Typo Fix）
- **中文操作步骤：**
  1. 登录 Classic Wix 编辑器（`brighterbeeacad.com`），依次打开 **Careers / Join Our Team**、**Contact**、**About** 页面及全站 **Footer（页脚）**。
  2. 逐页检查正文文字、按钮 `mailto:` 链接以及表单收件地址，搜索所有错误拼写的 `brighterbeeacademy.com`（错把 `.acad` 拼成 `academy`）。
  3. 将所有错拼邮箱与链接统一更正为机构官方唯一核验邮箱 **`Info@ahalearninginc.org`**（如需保留站内域名展示，仅允许使用真实注册域名 **`brighterbeeacad.com`**）。
  4. 点击 *Publish* 发布前，在预览模式中点击每一个邮件按钮，确认浏览器弹出的 `mailto:` 目标地址准确无误。
- **English Procedure:**
  1. Open the Classic Wix Editor for `brighterbeeacad.com` and inspect the **Careers / Join Our Team**, **Contact**, **About**, and global **Footer** sections.
  2. Search text blocks, button `mailto:` hrefs, and Wix Contact Form recipient notifications for every occurrence of the misspelled domain `brighterbeeacademy.com`.
  3. Replace every misspelled email address with the canonical official contact **`Info@ahalearninginc.org`** (and ensure any domain reference uses the real domain **`brighterbeeacad.com`**).
  4. Test every email link in Preview mode to confirm the `mailto:` target resolves cleanly to `Info@ahalearninginc.org`.

### Step 2.2 清理 `2027 Spring Camp` 中误挂的 2026 年 12 月营期（`DEF-011` · Camp Calendar Cleanup）
- **中文操作步骤：**
  1. 在 Wix 编辑器中打开 **Camps / Seasonal Programs** 页面，定位 **`2027 Spring Camp`** 栏目。
  2. 删除或归档所有被误归类在该栏目下的 **December 2026（2026 年 12 月冬季假期）** 营期日期与图文卡片。
  3. 按核定 2027 校历重新规范展示：
     - **2027 Spring Break Camp：** 2027 年 4 月新泽西春季假期（`$57.00 – $113.60 / 天` + 可选 `$12.36 / 小时` 延时托管）
     - **2027 Summer Enrichment Camp：** 2027 年 6–8 月分周主题营（自动享受 10% 兄弟姐妹折扣）
  4. 核对所有营期卡片的“报名 / Register”按钮均已指向零追踪统一报名页 `https://ahalearninginc.org/brighter-bee-register#bb-camps`。
- **English Procedure:**
  1. Open the **Camps / Seasonal Programs** page in Wix Editor and locate the **`2027 Spring Camp`** section.
  2. Remove or archive all **December 2026** winter holiday camp dates misfiled under `2027 Spring Camp`.
  3. Publish clean, date-accurate listings for **2027 Spring Break Camp** (April 2027 NJ spring break, `$57.00–$113.60/day` + `$12.36/hr` extended care) and **2027 Summer Enrichment Camp** (June–August 2027 weekly sessions with automatic 10% sibling discount).
  4. Wire every camp CTA button to `https://ahalearninginc.org/brighter-bee-register#bb-camps`.

### Step 2.3 替换不可点击的静态 JPEG `/register` 页面（`DEF-010` · Replace Static JPEG `/register`）
- **重要合规红线 / NJDPA A5328 Hard Rule:** **严禁**在 Classic Wix `/register` 页面直接插入原始 `hisawyer.com` `<iframe>`（会触发第三方 Google Ads 再营销像素，违反新泽西州 NJDPA + A5328 `$50,000/记录` 零门槛儿童数据红线）。
- **中文操作步骤（推荐零追踪统一方案）：**
  1. 在 Wix 后台打开 **`/register`** 页面，**彻底删除**不可点击的旧版静态 JPEG 课表图片。
  2. **方案 A（最优推荐 — Wix 301 重定向）：** 进入 Wix Dashboard → *SEO → URL Redirect Manager*，将 `/register` 直接设置跳转或引导至 **`https://ahalearninginc.org/brighter-bee-register`**（Cloudflare Pages 零追踪原生课表与家长交接页）。
  3. **方案 B（如需保留 Wix 页面承载）：** 在 `/register` 页面放置简洁文字介绍（`251 Washington Street, Jersey City, NJ 07302`、PS#16 免费接送、单科 `$692.38–$741.81`、双科联报 `$1,433.88–$1,483.32`、三科联报 `$2,175.39–$2,224.82`、小提琴私教 `$1,236.15`、`$30` 试听课、自动 10% 兄弟姐妹折扣），并在首屏正中放置醒目可点击按钮 **“View Live Schedule & Register (Parent/Guardian Portal)”**，直接链接至 `https://ahalearninginc.org/brighter-bee-register`。
  4. **清理 Wix 营销追踪像素：** 进入 Wix Dashboard → *Marketing & SEO → Marketing Integrations*，确认 **Google Ads、Google Tag Manager、Meta Pixel、TikTok Pixel** 全部处于 **Disconnected / Off** 状态。
- **English Procedure (Recommended Zero-Tracker Approach):**
  1. Open `/register` in Wix Editor and **permanently delete** the non-clickable static JPEG schedule image.
  2. **Option A (Recommended):** Redirect `/register` to the unified Cloudflare Pages zero-tracker hub at **`https://ahalearninginc.org/brighter-bee-register`** via Wix *SEO → URL Redirect Manager* (or a prominent immediate above-the-fold CTA hero).
  3. **Option B (If keeping a Wix landing summary):** Replace the JPEG with accessible semantic text cards listing tuition tiers (`$692.38–$741.81` single class, `$1,433.88–$1,483.32` 2-class bundle, `$2,175.39–$2,224.82` 3-class bundle, `$1,236.15` private violin, `$30` trial, `$57–$113.60/day` camps, `$12.36/hr` extended care, complimentary PS#16 pickup, automatic 10% sibling discount) and a live button linking to `https://ahalearninginc.org/brighter-bee-register` — **NEVER** embed a raw `hisawyer.com` iframe.
  4. **Verify Wix Ad-Tech Hygiene:** In Wix Dashboard → *Marketing & SEO → Marketing Integrations*, verify Google Ads, Google Tag Manager, Meta Pixel, and TikTok Pixel are **Disconnected / Off**.

---

## 3. Sawyer 目录上架与自动 10% 兄弟姐妹折扣核验 / Sawyer Catalog & Automatic Sibling Discount Check (`DEF-007`, `DEF-011`)

在 `hisawyer.com/aha-learning-inc` 后台新增实体教学点 **`Brighter Bee Academy — 251 Washington Street, Jersey City, NJ 07302`** 后，逐项勾选核验：

| 核验项 / Catalog Item | 目标定价与规则 / Target Price & Rule | 核验状态 / Status |
|---|---|---|
| Single Semester Class（单科班课） | `$692.38 – $741.81 / semester`（含 PS#16 免费接送勾选） | [ ] Verified |
| 2-Class Semester Bundle（双科联报包） | `$1,433.88 – $1,483.32 / semester` | [ ] Verified |
| 3-Class Semester Bundle（三科联报包） | `$2,175.39 – $2,224.82 / semester` | [ ] Verified |
| Private Violin Instruction（小提琴私教） | `$1,236.15 / semester` | [ ] Verified |
| Single Class Trial（试听课） | `$30.00 / trial` | [ ] Verified |
| 2027 Spring & Summer Camps（日营/假期营） | `$57.00 – $113.60 / day`（仅 2027 准确日期） | [ ] Verified |
| Extended Care Add-On（延时托管） | `$12.36 / hour` | [ ] Verified |
| **Automatic 10% Sibling Discount（自动 10% 兄弟姐妹折扣）** | Sawyer 原生自动规则生效；实测 2 名同家庭学员加入同一购物车自动减免 10%，**无需发邮件手工索码** | [ ] Verified |
| QuickBooks Class Mapping（财务分类映射） | 所有 Brighter Bee 订单与 `/payment` 收据均标记为 **`01-BrighterBee`** | [ ] Verified |

---

## 4. Acuity Scheduling 一周期并行对账与安全退订协议 / Acuity 1-Cohort Parallel-Run & Safe Cancellation (`D-OPS-001`)

> **严禁在未经首期完整账实核平前提前取消 Acuity！**  
> **Do NOT cancel Acuity (`brighterbeeacad.as.me`, `$324/yr`) until 1 full enrollment cohort reconciles 100% on Sawyer.**

1. **并行期开启（Week 4 – 首期报名结束）：**
   - [ ] 所有公开链接全部切换至 `https://ahalearninginc.org/brighter-bee-register`（Sawyer + 0% Zelle/RMB 通道）。
   - [ ] 将旧版 `brighterbeeacad.as.me` 设为内部只读/历史订单查询状态，禁止新公开流量流入，同时保留既有在读家庭的历史课次核对能力。
2. **首期 100% 账实核平验收（退出标准）：**
   - [ ] 核对 Sawyer 订单总额 + `/payment` Zelle/RMB 收据总额 = 银行对账单入账总额（误差 `$0.00`）。
   - [ ] 抽检至少 3 笔兄弟姐妹同报订单，确认 Sawyer 自动 10% 折扣无一遗漏、无手工邮件索码工单。
   - [ ] 确认 TechSoup QuickBooks Online Plus 中 `01-BrighterBee` Class 报表与当期招生人数 100% 一致。
3. **归档与退订（年省 `$324`）：**
   - [ ] 从 Acuity 完整导出历史客户名单、预约记录、签到表与财务明细 CSV，加密归档至 `Ahalearning Inc.` 机构财务/合规库。
   - [ ] 取得执行总裁（Lin Chen）书面确认后，正式取消 Acuity 付费订阅，并记录年省 `$324` 至财务台账。

---

## 5. 上线后自动化与人工验证清单 / Post-Fix Verification Commands (Suites A, D, E)

完成发布后，在终端运行以下验证命令（以及 W5 Playwright Compliance Sentinel）：

```bash
# 1. Confirm zero misspelled career domain on live Brighter Bee Wix pages & unified Cloudflare page
curl -fsSL https://www.brighterbeeacad.com/ | grep -i "brighterbeeacademy\.com" && echo "FAIL: typo still present" || echo "PASS: zero typo domain"
curl -fsSL https://ahalearninginc.org/brighter-bee-register | grep -i "brighterbeeacademy\.com" && echo "FAIL: typo still present" || echo "PASS: zero typo domain"

# 2. Confirm unified Brighter Bee registration page returns HTTP 200, indexable robots, interactive schedule mount, and zero hisawyer iframe
curl -fsSL https://ahalearninginc.org/brighter-bee-register | grep -q 'data-schedule-filter="brighter-bee"' && echo "PASS: interactive schedule mount present"
curl -fsSL https://ahalearninginc.org/brighter-bee-register | grep -qi '<iframe[^>]*hisawyer' && echo "FAIL: raw hisawyer iframe detected" || echo "PASS: zero hisawyer iframe"
```

- [ ] **Suite A（零广告像素铁壁）：** Playwright 巡检 `brighterbeeacad.com/register` 与 `ahalearninginc.org/brighter-bee-register` 零 Google Ads / GTM / Meta / TikTok 网络请求。
- [ ] **Suite D（死链与错拼拦截）：** 零 `brighterbeeacademy.com` 错拼，零 HTTP 4xx/5xx，所有注册按钮可点击并弹出成年家长/监护人确认交接框。
- [ ] **Suite E（转化冒烟）：** 明确渲染全部 6 类课程/联报/私教/试听卡片与 2027 准确营期，绝不退化为纯静态 `<img>` 图片。
