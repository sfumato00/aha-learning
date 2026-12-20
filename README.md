# Aha Learning — 5-Year ROI-Maximal Architecture Roadmap & Milestone 1 Compliant Assembly

[![Aha Learning CI/CD Pipeline](https://github.com/sfumato00/aha-learning/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/sfumato00/aha-learning/actions/workflows/ci-cd.yml)

**Entity:** Ahalearning Inc. (IRS 501(c)(3) Nonprofit · EIN `92-2493977`)  
**Live Cloudflare Worker Staging:** https://aha-learning.ahalearning-inc.workers.dev  
**Cloudflare Account:** `aha-learning` (`a05d2cd52dd76dfca6d4dfe0b296eeec`)  
**Stack:** Cloudflare Workers + Static Assets (`cf` CLI · `cloudflare.config.ts`) · Zero-Tracker Schedule Engine · Multi-Rail Tuition Router (`0% Zelle`, `Alipay/WeChat RMB`, `Sawyer`, `Zeffy $0 Donations`) · TechSoup QuickBooks 6-Class Exporter · Playwright 6-Suite Compliance Sentinel

## Repository Structure

| Path | Description |
|---|---|
| `cloudflare.config.ts` & `src/index.ts` | Cloudflare Workers + Static Assets deployment configuration (`accountId` bound to `aha-learning`, Workers Logs & Traces enabled, `/api/receipt` & `/api/health` Worker entrypoint) |
| `.github/workflows/` | 4-workflow zero-manual-QA GitHub Actions CI/CD suite (`ci-cd.yml`, `pr-preview-cleanup.yml`, `weekly-live-sentinel.yml`, `promote-production.yml`) |
| `scripts/post-deploy-smoke.mjs` | Zero-dependency live edge smoke verifier (CSP/HSTS/DENY headers, Zeffy `/donate` CSP, `/api/health`, core routes, `/payment-new` 301, `/api/receipt` sanitization + WeChat RMB block, `/functions/api/receipt.js` 404) |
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

## CI/CD Workflows & Governance Gates

All workflows run on Node 24 LTS with top-level `permissions: {}` (job-scoped least privilege), fork-PR secret isolation (`head.repo.full_name == github.repository`), immutable build-once `--prebuilt` deployment via `npx cf`, and automated post-deploy verification.

| Workflow | Trigger | Required Checks / Gates | Action |
|---|---|---|---|
| [`ci-cd.yml`](.github/workflows/ci-cd.yml) | `pull_request` (`main`), `push` (`main`), `workflow_dispatch` | `verify-and-build` (financial model, QB 6-Class tests, 386-assertion local sentinel, H1–H4 staging lock check, `cf build`, `cf deploy --prebuilt --dry-run`) + `playwright-chromium` (6-Suite Chromium Sentinel) | Non-fork PRs deploy ephemeral `pr-<N>` preview + smoke check + sticky PR comment; `main` deploys prebuilt Worker to `staging` (`https://aha-learning.ahalearning-inc.workers.dev`) + live smoke check |
| [`pr-preview-cleanup.yml`](.github/workflows/pr-preview-cleanup.yml) | `pull_request` (`closed`) | Non-fork PR check | Deletes ephemeral `pr-<N>` preview via `npx cf previews delete pr-<N> --worker aha-learning --force` (treats already-deleted/absent previews cleanly) |
| [`weekly-live-sentinel.yml`](.github/workflows/weekly-live-sentinel.yml) | `schedule` (Sunday 02:00 ET / `0 7 * * 0` UTC) & `workflow_dispatch` | Full 6-Suite Chromium Playwright audit with `RECORD_HAR=1` against `inputs.target_url` / `vars.SENTINEL_TARGET_URL` / staging URL | Archives 90-day Playwright report + `njdpa-zero-adtech-audit.har`; opens/updates a single deduplicated `compliance-p0` GitHub Issue on failure |
| [`promote-production.yml`](.github/workflows/promote-production.yml) | Manual `workflow_dispatch` (`environment: production`) | **Hard-gated:** strict `check-release-gates.mjs` (NO `--expect-blocked`, exits 1 while any of `H1–H4` is open) + `confirm_gates_cleared == 'true'` | Blocks production release until all human gates (`H1`, `H2`, `H3`, `H4`) are unlocked, then runs `npm run verify:production`, builds, deploys prebuilt Worker, and smoke-verifies live production |

## Quick Verification & Deployment Runbook

```bash
# Run all automated financial, QuickBooks, compliance sentinel (386 assertions), and staging gate checks
npm run verify:all

# Build & validate Cloudflare Workers output locally (no credentials required)
npm run build
npx cf deploy --prebuilt --dry-run

# Run post-deploy live smoke checks against Staging or any PR Preview URL
npm run smoke:post-deploy -- https://aha-learning.ahalearning-inc.workers.dev

# Run post-deploy smoke checks against local staging emulator (:8788)
# (use --skip-health only for the static local emulator; live Workers always enforce /api/health)
node m1-assembly/compliance-sentinel/scripts/run-local-sentinel.mjs --serve-only --port 8788 &
npm run smoke:post-deploy -- http://127.0.0.1:8788 --skip-health

# Deploy manually to Cloudflare Workers (requires scoped CLOUDFLARE_API_TOKEN for aha-learning)
npm run deploy
```

> **Governance Notice:** Production custom-domain DNS cutover (`ahalearninginc.org`) remains programmatically gated by `HARD STOP GATES H1` (External Licensed Counsel sign-off), `H2` (Owner `$1` financial rail binding), and `H4` (Owner DNS approval).
