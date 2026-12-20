# Visual Verification & Taste-Transfer Review Report

**Reference URL:** `https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/`  
**Target Site:** Aha Learning Milestone 1 PoC (`/Users/l/repos/consulting/aha-learning-5yr/m1-assembly/site/`, 16 routes)  
**Selected Direction:** **Direction 2 — `Adapted`** (see [content-mapping.md](./content-mapping.md) & [directions/comparison.html](./directions/comparison.html))  
**Verification Date:** 2026-12-19

---

## 1. Before & After Visual Artifacts

| View | Before Transfer (Baseline M1 PoC) | After Transfer (`Adapted` Taste on M1 PoC) |
|---|---|---|
| Desktop Home (`1440x900` Fold) | [target-before-home/viewport-1440x900-fold.png](./evidence/target-before-home/viewport-1440x900-fold.png) | [target-after-home/viewport-1440x900-fold.png](./evidence/target-after-home/viewport-1440x900-fold.png) |
| Desktop Home (`1440x900` Full) | [target-before-home/viewport-1440x900-full.png](./evidence/target-before-home/viewport-1440x900-full.png) | [target-after-home/viewport-1440x900-full.png](./evidence/target-after-home/viewport-1440x900-full.png) |
| Mobile Home (`375x812` Fold) | [target-before-home/viewport-375x812-fold.png](./evidence/target-before-home/viewport-375x812-fold.png) | [target-after-home/viewport-375x812-fold.png](./evidence/target-after-home/viewport-375x812-fold.png) |
| Narrow Mobile (`320x568` Fold) | *Not previously tested* | [target-after-home/viewport-320x568-fold.png](./evidence/target-after-home/viewport-320x568-fold.png) |
| Desktop Register (`1440x900`) | *Legacy dark-serif theme* | [target-after-register/viewport-1440x900-fold.png](./evidence/target-after-register/viewport-1440x900-fold.png) |
| Desktop Payment (`1440x900`) | *Legacy dark-serif theme* | [target-after-payment/viewport-1440x900-fold.png](./evidence/target-after-payment/viewport-1440x900-fold.png) |

---

## 2. Eight-Dimension Multi-Viewport Audit (`1440x900`, `375x812`, `320x568`)

| Dimension | Status | Measured Evidence |
|---|---|---|
| 1. Typography | **PASS** | Pure cross-OS sans (`Arial, Helvetica, -apple-system, PingFang SC`, `portabilityRisk: low`, `loadedWebfonts: []`), `54px w=800 lh=1.08` display H1, `40px` section H2, `12px` uppercase `0.22em` eyebrows, `tabular-nums` pricing/ledger indices. |
| 2. Whitespace & Rhythm | **PASS** | `1180px` desktop container, `96px` section vertical cadence, clean `#FFFFFF` ↔ `#F6F8F5` ↔ `#FFFFFF` ↔ `#123F32` split ↔ `#FFFFFF` ↔ `#F4F6F3` footer rhythm. |
| 3. Hierarchy & Contrast | **PASS** | Primary ink `#183F34` on `#FFFFFF` (`11.7:1` AAA), darkened AA+ muted ink `#526058` (`>= 6.1:1`), crisp `#FFFFFF` & `#E9C756` on `#123F32`, dark ink inside white `.alert-box` callouts on dark heroes. |
| 4. Imagery & Graphics | **PASS** | `brokenImages: []` across all viewports; bespoke self-hosted flat SVG artworks (`/assets/hero-aha-visual.svg`, `/assets/split-mentor-visual.svg`) strictly honor CSP `img-src 'self' data:` and IP hygiene. |
| 5. Color Discipline | **PASS** | Strict `#123F32` deep pine + surgical `#E9C756`/`#B58E1D` gold + neutral sage-grays; zero competing accents or default browser blues. |
| 6. Surfaces & Deliberate Omissions | **PASS** | **`zeroBoxShadows: true`** and **`zeroGradients: true`** confirmed programmatically by `capture_evidence.mjs` across ALL 7 audited page/viewport captures; light `#F4F6F3` editorial footer restored. |
| 7. Interactive States & M1 Sentinel | **PASS** | `3px solid #E9C756` `:focus-visible` ring, `#123F32 -> #275E4D` hover lift, mobile `.nav-toggle` drawer unified across all 16 routes, Parent/Guardian Sawyer handoff modal intact, **386/386** Compliance Sentinel assertions PASS, **5/5** QuickBooks CSV unit tests PASS, `H1/H2/H4` release-gate blocker confirmed active. |
| 8. Responsive Integrity | **PASS** | `scrollWidth === clientWidth` (`hasHorizontalOverflow: false`) on `1440x900` (`1440/1440`), `375x812` (`375/375` with exact mobile white-canvas hero flip), and `320x568` (`320/320`); zero clipped elements, zero console/page errors. |

---

## 3. Major Deviations Found & Resolved During Calibration + Visual Review

| Stage | Deviation Found | Root Cause & Fix Rationale | Post-Fix Verification |
|---|---|---|---|
| **Stage 3 Calibration (`v1 -> v2`)** | Header CTA button `Schedule a Consultation` lost white text & padding (`180px` vs `227px`), shifting nav rail by ~80px | `.site-nav a` (`0,1,1`) overrode `.btn-primary` (`0,1,0`). Scoped nav links strictly as `.site-nav a:not(.btn)` and set `40px` nav gap. | Band 0 `meanAbsChannelDelta` dropped **`33.58 -> 30.16` (-10.2%)**; `Schedule a Consultation` button achieved 100% pixel-exact overlap in `diff-v2.png`. |
| **Stage 5a Visual Audit (Home)** | Secondary `Work With AHA` `.btn-outline` inside `#123F32` `.split-cta-panel` rendered dark pine text on dark pine background | `.btn-outline` light override was scoped only to `.hero .btn-outline`. Added `.split-cta-panel .btn-outline` white border/text rule and tightened `.consult-strip` gap. | Re-captured `target-after-home/viewport-1440x900-full.png` — crisp white-outline contrast confirmed; sentinel **386/386 PASS**. |
| **Cross-Route Consistency (W3/W4 pages)** | `register.html`, `payment.html`, `donate.html`, `learning-peers.html`, and `brighter-bee-register.html` lacked the SVG brand mark & mobile `.nav-toggle` drawer | Parallel Layer 2 worktrees used minimal text headers. Unified all 5 pages onto the calibrated SVG brand mark + accessible `.nav-toggle` + right-aligned `Explore & Register` CTA. | All 16 routes share uniform header geometry & mobile drawer behavior; zero sentinel regressions. |

---

## 4. Remaining Intentional Differences (`Target Decision`)

1. **Owned Editorial SVG Artwork vs. Reference Stock Photography:** Reference hero & split-CTA use unowned/Wix-hosted photos. Our M1 PoC uses self-hosted flat geometric SVG compositions (`/assets/hero-aha-visual.svg`, `/assets/split-mentor-visual.svg`) to enforce IP hygiene and strict CSP `img-src 'self' data:` — structured as drop-in slots once Aha Learning supplies owned campus photography post-H1.
2. **All 7 Real M1 Routes & Compliance Artifacts Retained:** Replaced reference's dead `Log in` / newsletter form / `info@learninginc.org` typo with Aha Learning's live `/register`, `/payment`, `/donate`, `/learning-peers`, `/agreements`, `Info@ahalearninginc.org`, EIN `92-2493977`, and H1/H2 governance locks.
3. **Darkened Muted Ink (`#647069 -> #526058`):** Ensures `>= 6.1:1` WCAG AA+ legibility across dense bilingual English/中文 forms and schedule cards.

---

## 5. Stage 5b Holdout Blind Test Status (Honest Coverage Report)

- **Phase 1 — Sealed Prediction (`COMPLETED`):** Built `blind-test/predicted-about/index.html` strictly from `DESIGN.md` reference-measured tokens prior to any inspection of the reference `/about` URL, captured `1440x900` & `375x812` renders, and sealed SHA-256 hashes in [prediction-manifest.json](./blind-test/prediction-manifest.json) (`sealed_at_utc: 2026-12-20T03:13:23Z`).
- **Phase 2 — Reveal Audit (`Blind Test: Not Executed — Reference Coverage Limited`):** Upon revealing `https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/about`, the host returned **`HTTP 404`** (`301 Moved Permanently / cloudflare` stub) — confirming the Wix Headless draft is a **single-page unlaunched prototype** with no published inner holdout route. Per the skill's Insufficient Coverage Rule, we explicitly record **Blind Test: Not Executed (no live reference holdout page)** rather than claiming an invalid pass; inner-page layouts (`/about`, `/register`, `/payment`, `/donate`, `/learning-peers`) are transparently documented as `Target Decision` extrapolations of Laws 1–6.

---

## 6. Confirmed Target Visual Baseline Rule

The captured `target-after-*` screenshots (`Site SHA-256: abdb2babfb887e4287dc708a098b28239f2cd6ede876b8e80934f45beba2ff3e`, **386/386** Sentinel PASS) establish the **new confirmed target baseline** for Aha Learning's Milestone 1 PoC. Future regressions must diff against these confirmed target captures and never silently overwrite baselines on unexpected diffs.
