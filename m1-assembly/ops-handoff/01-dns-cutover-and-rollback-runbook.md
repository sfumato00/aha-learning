# Zero-Downtime DNS Cutover & 5-Minute Rollback Runbook (T-48h → T+30d)
# 生产域名零停机 DNS 切换与 5 分钟一键回滚操作卡（T-48h 至 T+30d）

**Document Owner / 责任人：** President (Lin Chen) & Operations Coordinator · Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
**Governance Gate / 硬停机门禁：** `HARD STOP GATE H4` (`gates/h4-dns-cutover.json`) · Decision `D-OPS-001`  
**Primary Domain / 主域名：** `ahalearninginc.org` (GoDaddy Website Builder 8.0 → Cloudflare Pages)  
**Secondary Monitored Domains / 联动巡检域名：** `brighterbeeacad.com` · `learningpeers.net`  
**Canonical Contact / 官方联系邮箱：** `Info@ahalearninginc.org`

---

## 0. Mandatory Pre-Flight Gate Lock（切换前强制四道门禁核验）

> **STOP / 严禁越界：** Never modify any GoDaddy production DNS record until `check-release-gates.mjs` exits `0` (confirming **H1 External Counsel**, **H2 Owner $1 Payment Binding**, **H3 Staging Sentinel 100% Green**, and **H4 Owner DNS Approval** are ALL unlocked).  
> **中文红线：** 在 `check-release-gates.mjs` 返回退出码 `0`（即 `H1` 律师书面签核、`H2` 机构负责人 $1 实测绑定、`H3` 哨兵 100% 全绿、`H4` 总裁切流签字全部解锁）之前，**严禁**修改任何 GoDaddy 生产 DNS 记录！

```bash
node aha-learning-5yr/m1-assembly/compliance-sentinel/scripts/check-release-gates.mjs
# Expected before cutover: Exit Code 0 ("All HARD STOP GATES (H1–H4) verified")
```

### 1Password Nonprofit Super-Admin Vault Verification（机构资产主权清点）
Confirm all **7** super-admin logins are stored inside `Ahalearning Inc.`'s organization-owned **1Password Nonprofit** vault (zero contractor personal accounts):
- [ ] GoDaddy DNS Registrar (`ahalearninginc.org`)
- [ ] Cloudflare Pages & Edge Workers (`ahalearninginc.org`)
- [ ] GitHub Organization Repository (`m1-assembly`)
- [ ] Sawyer for Business (`hisawyer.com/aha-learning-inc`, `location_id: 47110`)
- [ ] Zeffy 501(c)(3) Nonprofit Portal (EIN `92-2493977`)
- [ ] TechSoup QuickBooks Online Plus ($80/yr, 40-Class license)
- [ ] Course Pod Live Classrooms (JJonline & Learning Peers)

---

## 1. Timeline Execution Card: T-48h to T+30d（全流程时间轴操作卡）

| Window / 时间节点 | Exact Action (EN + 中文) | Verification Command / 验收标准 |
|---|---|---|
| **T-48 Hours**<br>*(Friday Evening ET / 美东周五晚)* | 1. Log in to **GoDaddy DNS** for `ahalearninginc.org`.<br>2. **Export full DNS Zone File** backup and upload it to **1Password Nonprofit** + Google Workspace Compliance Vault (record SHA-256 in `gates/h4-dns-cutover.json`).<br>3. Lower `TTL` on root `@` (`A`) and `www` (`CNAME`) records to **300 seconds** (5 minutes). Do **not** touch `MX`, `TXT` (SPF/DKIM/DMARC), or email records!<br>4. Confirm GoDaddy Builder 8.0 stays intact as a **30-day read-only rollback snapshot**.<br>*中文：导出完整 DNS Zone 备份存入 1Password；将 `@` 与 `www` 的 TTL 调降至 300 秒；严禁改动任何邮箱 MX/SPF/DKIM 记录。* | ```bash\ndig +nocmd ahalearninginc.org A +noall +answer\ndig +nocmd www.ahalearninginc.org CNAME +noall +answer\n```\nConfirm TTL `<= 300` before T-0. |
| **T-1 Hour**<br>*(Sunday 20:00 ET)* | 1. Re-run local staging sentinel + `check-release-gates.mjs` → confirm `0` errors.<br>2. Confirm Cloudflare Pages custom domains (`ahalearninginc.org` + `www.ahalearninginc.org`) are pre-configured and preview URL loads all 16 routes cleanly.<br>3. Pre-stage the **original GoDaddy IP / CNAME values** in a side-by-side notepad for instant 5-minute rollback.<br>*中文：复核 Cloudflare Pages 预览环境全绿，并在手边备好原 GoDaddy 解析记录值以备 5 分钟一键回滚。* | Preview URL returns HTTP `200` on `/`, `/register`, `/payment`, `/donate`, `/agreements`, `/learning-peers`, `/brighter-bee-register`. |
| **T-0 Cutover**<br>*(Sunday 21:00 ET Off-Peak / 周日晚 21:00 低峰窗口)* | 1. Obtain written **H4** go-ahead from President Lin Chen.<br>2. Update `ahalearninginc.org` DNS in GoDaddy to Cloudflare Pages target (or activate Cloudflare authoritative DNS proxy with preserved MX/TXT email records).<br>3. Verify Cloudflare Universal SSL/TLS Edge Certificate turns **Active** and HSTS green lock appears.<br>4. Verify **Course Pod**, **Zelle (`ahalearninginc@gmail.com`)**, and **`key.us` (`https://key.us/s/YBeyzzNmba`)** experience **zero downtime** (they are completely decoupled from GoDaddy).<br>*中文：取得 H4 签字后切流至 Cloudflare Pages，确认 HTTPS 绿锁生效；Course Pod、Zelle 与 key.us 全程零停服。* | ```bash\ncurl -I https://ahalearninginc.org/\ncurl -I https://ahalearninginc.org/payment-new\n```\nVerify `HTTP/2 200` + `content-security-policy: ... script-src 'self'` on `/`, and `HTTP/2 301` → `/payment` on `/payment-new`. |
| **T+1 Hour**<br>*(Sunday 22:00 ET)* | 1. Run full **Playwright 6-Suite Production Sentinel** with HAR archival against live `https://ahalearninginc.org`.<br>2. Execute **1 live $1 Zeffy donation** on `/donate` (confirm $0 fee + IRS receipt) and **1 test receipt submission** on `/payment` → `/api/receipt`.<br>3. Archive `njdpa-zero-adtech-audit.har` + HTML report into the Ahalearning Inc. Compliance Vault (NJDPA A5328 affirmative due-diligence record).<br>4. Update `gates/h3-sentinel-evidence.json`: set `production_post_cutover_status` to `"PASS_100_PERCENT"`.<br>*中文：针对生产域名执行全量 6 大套件巡检并导出零广告像素 HAR 证据包永久归档；完成 1 笔 $1 捐赠与 1 笔收据冒烟测试。* | ```bash\ncd aha-learning-5yr/m1-assembly/compliance-sentinel\nSENTINEL_MODE=production BASE_URL=https://ahalearninginc.org RECORD_HAR=1 npx playwright test\n```\nMust pass **100%** with `0` ad-tech requests. |
| **T+1 to T+30 Days**<br>*(Parallel Stabilization / 并行稳态期)* | 1. Weekly Sunday 02:00 ET (`0 7 * * 0`) GitHub Actions Sentinel monitors live production automatically.<br>2. Run **Brighter Bee Acuity (`brighterbeeacad.as.me`) in parallel** for 1 complete enrollment cohort per `payments-qb/acuity-parallel-run-playbook.md`.<br>3. Once 100% of orders & 10% sibling discounts reconcile to `$0.00` variance, cancel Acuity (**saving $324/yr**) and retire excess GoDaddy Website Builder hosting after Day 30.<br>*中文：每周日自动巡检护航；Brighter Bee 保持 1 个招生批次并行核平后正式退订 Acuity（年省 $324），第 30 天下线旧 GoDaddy 建站套餐。* | 4 consecutive green Sunday Sentinel runs + `$0.00` QuickBooks variance across all 6 Classes. |

---

## 2. Emergency 5-Minute Rollback Procedure（5 分钟一键回滚应急卡）

**Trigger Conditions / 立即触发回滚的红线：**
- Any P0 failure in Playwright Suite A (unauthorized ad-tech pixel detected) or Suite E (broken `/register`, `/donate`, or `/payment` submission) that cannot be fixed within 10 minutes.
- SSL certificate provisioning stall exceeding 15 minutes causing browser security warnings.

**Exact 3-Step Rollback (RTO <= 300 Seconds / 5 分钟全球恢复原状):**
1. **Open GoDaddy DNS (Minute 1):** Log in via 1Password Nonprofit → `ahalearninginc.org` → DNS Management.
2. **Restore Pre-Staged Legacy Records (Minute 2):** Replace the Cloudflare Pages `@` (`A`/`CNAME`) and `www` records with the exact original GoDaddy Website Builder 8.0 records from your T-48h exported Zone Backup (keep `TTL = 300s`). **Never alter `MX`/`TXT` email records.**
3. **Verify Restoration & Notify (Minutes 3–5):**
   ```bash
   dig +short ahalearninginc.org A
   curl -I https://ahalearninginc.org/
   ```
   Confirm legacy GoDaddy site loads cleanly, notify President Lin Chen (`Info@ahalearninginc.org`), diagnose the defect safely on Cloudflare Preview, re-pass all 6 Playwright Suites, and schedule a clean retry.

---

## 3. Cutover Sign-Off Log（上线切换签字留档）

| Role / 角色 | Name / 姓名 | Signature / 签字 | Date & Time (ET) / 日期时间 |
|---|---|---|---|
| **President (Gate H4 Approver)** | Lin Chen | _______________________ | ____________________ |
| **Operations Coordinator** | _______________________ | _______________________ | ____________________ |
| **Technical Cutover Operator** | _______________________ | _______________________ | ____________________ |
