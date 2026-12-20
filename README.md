# Aha Learning — 5-Year ROI-Maximal Architecture Roadmap & Milestone 1 Compliant Assembly

**Entity:** Ahalearning Inc. (IRS 501(c)(3) Nonprofit · EIN `92-2493977`)  
**Live Cloudflare Worker Preview:** https://aha-learning.ahalearning-inc.workers.dev  
**Cloudflare Account:** `aha-learning` (`a05d2cd52dd76dfca6d4dfe0b296eeec`)  
**Stack:** Cloudflare Workers + Static Assets (`cf` CLI · `cloudflare.config.ts`) · Zero-Tracker Schedule Engine · Multi-Rail Tuition Router (`0% Zelle`, `Alipay/WeChat RMB`, `Sawyer`, `Zeffy $0 Donations`) · TechSoup QuickBooks 6-Class Exporter · Playwright 6-Suite Compliance Sentinel

## Repository Structure

| Path | Description |
|---|---|
| `cloudflare.config.ts` & `src/index.ts` | Cloudflare Workers + Static Assets deployment configuration (`accountId` bound to `aha-learning`, Workers Logs & Traces enabled, `/api/receipt` & `/api/health` Worker entrypoint) |
| `m1-assembly/site/` | 16-route static edge site (transferred `Adapted` editorial design system, zero `box-shadow`, zero CSS gradients, strict zero-ad-tech CSP `_headers`, HTTP 301 `_redirects`, native zero-tracker Sawyer schedule engine, bilingual EN/中文 `/payment` 30s receipt portal) |
| `m1-assembly/payments-qb/` | TechSoup QuickBooks Online Plus 6-Class CSV exporter, unit tests (`test_qb_export.mjs`), Brighter Bee Sawyer catalog CSV & Acuity parallel-run playbook |
| `m1-assembly/lp-rescue/` | `learningpeers.net` WordPress MU-plugin stripping `noindex`/`Site Title`/dead CTAs + Pre-Classroom VPC 90-day TTL schema + `D-LEGAL-002` tutor age-gate config |
| `m1-assembly/compliance-sentinel/` | 6-Suite Playwright Compliance & Conversion Sentinel CI (`NJDPA A5328` zero-ad-tech, SEO hygiene, zero legal placeholders, link/404 guard, conversion smoke, redirect/header checks) + zero-dep local staging verifier + programmatic `H1–H4` release-gate blocker |
| `m1-assembly/counsel-pack/` & `gates/` | External Licensed US Counsel 5-question engagement brief, 5-vendor `16 C.F.R. § 312.8(c)` outreach letters, and `HARD STOP GATES H1–H4` manifests |
| `m1-assembly/ops-handoff/` | Bilingual (EN/中文) Zero-CTO coordinator runbooks & T-48h zero-downtime DNS cutover / 5-minute rollback card |
| `5-year-roadmap.md` & `milestone-1-agentic-assembly.md` | Board-grade 5-Year Architecture & ROI Master Plan (2027–2031) & Milestone 1 Execution Blueprint |
| `Aha-Learning-5-Year-Agentic-Architecture-Blueprint.pdf` | 8-page hardcover WeChat-shareable Executive PDF |
| `scripts/verify_financial_model.py` | Single Source of Truth programmatic financial & TCO verification model (`$109,282` 5-Yr TCO vs. `$231,900` monolith) |
| `taste-transfer/` | Complete 5-stage `website-taste-transfer` audit (`DESIGN.md`, `content-mapping.md`, 3-direction comparison, `review-report.md`, visual captures) |

## Quick Verification & Deployment

```bash
# Run all automated financial, QuickBooks, compliance sentinel (386 assertions), and release-gate checks
npm run verify:all

# Preview & deploy to Cloudflare Workers (aha-learning account)
npm install
npm run deploy:dry-run
npm run deploy
```

> **Governance Notice:** Production custom-domain DNS cutover (`ahalearninginc.org`) remains programmatically gated by `HARD STOP GATES H1` (External Licensed Counsel sign-off), `H2` (Owner `$1` financial rail binding), and `H4` (Owner DNS approval).
