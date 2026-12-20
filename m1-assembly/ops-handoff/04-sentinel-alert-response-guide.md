# Coordinator 3-Step Response Card: Playwright Compliance Sentinel Alert
# 运营协调员 3 步应急响应卡：收到 Playwright 合规哨兵告警邮件后怎么做

**Automated Schedule / 自动巡检周期：** Every **Pull Request** + Every **Sunday 02:00 ET** (`cron: '0 7 * * 0'`)  
**Purpose / 哨兵目标：** Guarantee Aha Learning (`ahalearninginc.org`), Brighter Bee, and Learning Peers **never regress** on NJDPA A5328 zero-ad-tech child privacy, SEO indexing, legal placeholders, or tuition/donation conversion — even with **zero full-time CTO**.

---

## Step 1 (2 Min): Open the Alert Link & Identify the Red Suite（第一步：打开告警链接，看清哪一套件变红）

1. Click **"View Workflow Run"** in the GitHub Actions alert email (or open **GitHub → Actions → `Aha Learning Compliance & Conversion Sentinel (Suites A–F)`**).
2. Click the red failed job (`staging-verifier-and-gates` or `playwright-browser-sentinel`).
3. Note two exact facts from the red line:
   - **Which Suite failed?** (`Suite A` / `Suite B` / `Suite C` / `Suite D` / `Suite E` / `Suite F`)
   - **Which URL / Route failed?** (e.g., `/register`, `/privacy-policy`, `/payment`)
4. Download the attached **Artifact ZIP** (`playwright-compliance-sentinel-<run_id>`) — it contains screenshots, browser failure traces, and the network HAR file showing the exact offending request!

---

## Step 2 (5–15 Min): Match the Failing Suite to Your Immediate Action（第二步：按套件代码对表处置）

| Failing Suite | Severity / 级别 | What Broke（发生了什么） | Immediate Action（立即处置动作 · EN + 中文） |
|---|---|---|---|
| **Suite A**<br>*(NJDPA A5328 Ad-Tech / CSP)* | **P0 EMERGENCY**<br>*(Act within 1 hr)* | An ad-tech pixel (`googleadservices`, `AW-664739890`, `googletagmanager`, Meta/TikTok), a raw `hisawyer.com` `<iframe>`, or an inline `<script>` appeared on a page. | **1.** Immediately revert the latest commit/PR in GitHub (click **Revert** → merge) OR restore Cloudflare Pages to the previous green deployment (1-click in Cloudflare Pages → Deployments → **Rollback**).<br>**2.** Notify President Lin Chen (`Info@ahalearninginc.org`) and External Counsel if live production emitted any ad pixel on a child page.<br>*中文：最高级别红灯！立即在 Cloudflare Pages 点击一键回滚至上一绿灯版本，删除任何私自嵌入的 Sawyer iframe 或广告脚本，并第一时间通报总裁。* |
| **Suite B**<br>*(SEO & Brand Hygiene)* | **P1 High**<br>*(Same day)* | A page acquired `noindex`, `"Site Title"`, missing canonical link, or stale `2023` copyright (most common after a WordPress theme/plugin update on `learningpeers.net`). | **1.** If on `learningpeers.net`, check that `wp-content/mu-plugins/aha-lp-compliance-rescue.php` is still active and WordPress Settings → Reading → *"Discourage search engines"* is **unchecked**.<br>**2.** If on `ahalearninginc.org`, restore `<meta name="robots" content="index, follow">` and `<link rel="canonical">` in the affected HTML file. |
| **Suite C**<br>*(Legal Placeholders & `/agreements`)* | **P0 / P1**<br>*(Same day)* | Unfilled `[e.g., ...]` / `[Insert ...]` / `[TBD]` text, legacy `"Advertising partners"` copy on `/privacy-policy`, or `"Loading files"` reappeared on `/agreements`. | **1.** Check `site/legal/counsel-slots.json` and the affected page.<br>**2.** Remove any accidental template brackets immediately. **Never invent new legal text** — only paste finalized text approved by External Licensed Counsel under Gate `H1`. |
| **Suite D**<br>*(Dead Links, 404s & Info Leaks)* | **P1 High**<br>*(Same day)* | A broken internal asset (HTTP >= 400), dead CTA (`href="#"` or missing `href`), typo email (`info@learninginc.org` / `brighterbeeacademy.com`), or private `/admin/analytics/` link appeared. | **1.** Check the exact failing URL in the Sentinel log.<br>**2.** Fix the broken `href` or typo back to `Info@ahalearninginc.org` / public LinkedIn `https://www.linkedin.com/company/aha-learning-inc/`. |
| **Suite E**<br>*(Conversion & Payments)* | **P0 Revenue**<br>*(Within 2 hrs)* | `/register` failed to load all 18 `schedules.json` cards, `/brighter-bee-register` lost interactive buttons, `/donate` broke Zeffy/EIN notice, or `/payment` receipt form failed validation. | **1.** If you recently edited `site/data/schedules.json`, revert the edit (likely a missing comma or quote).<br>**2.** Check Cloudflare Pages Functions logs for `/api/receipt` and verify `https://key.us/s/YBeyzzNmba` and Zelle (`ahalearninginc@gmail.com`) remain intact. |
| **Suite F**<br>*(301 Redirects, Headers & Gates)* | **P1 Security**<br>*(Same day)* | A legacy `_redirects` 301 rule, `_headers` security header (CSP/HSTS/DENY), or `H1–H4` release gate check failed. | **1.** Confirm `site/_headers` and `site/_redirects` were not accidentally deleted or overwritten.<br>**2.** If `check-release-gates.mjs` blocked a deploy, confirm whether `H1`, `H2`, or `H4` is intentionally still pending human sign-off. |

---

## Step 3 (2 Min): Re-Run Sentinel & Confirm 100% Green Closure（第三步：复跑哨兵确认 100% 恢复绿灯）

1. After merging the fix (or completing a 1-click Cloudflare Pages rollback):
   - Open **GitHub → Actions → `Aha Learning Compliance & Conversion Sentinel (Suites A–F)` → Run workflow**.
   - Select `target_mode: production` (for live site) or `staging` (for preview) → click **Run workflow**.
2. Wait **~2 minutes** for **100% Green** across all 6 Suites (`A`–`F`).
3. Save the green run URL and updated HAR artifact into the Compliance Vault (`Compliance / Sentinel-Incidents / YYYY-MM-DD`) and close the alert with President Lin Chen (`Info@ahalearninginc.org`).

**Escalation Contacts / 升级联系人：**
- **Executive Sponsor / 机构负责人：** President Lin Chen — `Info@ahalearninginc.org`
- **Part-Time Technical Advisor / 兼职技术顾问：** Stored in **1Password Nonprofit** → `Emergency Escalation Contacts` (any competent web engineer can diagnose & resolve within 72 hours using `.trellis/` + this repository).
