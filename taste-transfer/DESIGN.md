---
schema: website-taste-transfer.design.v1
source_type: live_url
sources:
  - id: ref-home
    input: "https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/"
    viewports: ["1440x900", "768x1024", "375x812"]
    states: ["default", "hover", "focus-visible", "scroll", "reduced-motion"]
holdout_sealed:
  - id: ref-about-holdout
    input: "https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/about"
    status: "SEALED_UNINSPECTED_FOR_STAGE_5B"
tokens:
  color:
    canvas: "#FFFFFF"
    surface_sage: "#F6F8F5"
    surface_footer: "#F4F6F3"
    primary: "#123F32"
    primary_hover: "#275E4D"
    ink: "#183F34"
    ink_muted: "#647069"
    accent_gold: "#E9C756"
    accent_gold_deep: "#C8A12E"
    rule: "#DFE5DF"
  typography:
    display: "Arial, Helvetica, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', sans-serif"
    body: "Arial, Helvetica, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', sans-serif"
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
  geometry:
    container_max: "1180px"
    radius_button: "12px"
    radius_card: "16px"
    radius_mobile_cta_pill: "999px"
    rule_width: "1px"
    button_border_width: "2px"
    shadow_default: "none"
    gradient_default: "none"
---

# DESIGN.md — Reference Taste Specification (`headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com`)

## 1. Capture Scope & Coverage Limits

- **Inspected Reference Source:** `ref-home` (`https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/`, title `"Aha Learning — Learning that sparks an “aha.”"`), captured via `scripts/capture_evidence.mjs` in Chromium (`1440x900`, `768x1024`, `375x812`, plus `prefers-reduced-motion: reduce`, `:hover`, `:focus-visible`, and scroll probes).
- **Target Baseline Captured:** `target-before-home` (`aha-learning-5yr/m1-assembly/site/index.html`, `1440x900` & `375x812`).
- **Explicitly NOT Inspected:**
  - `https://headless-loiklidkqha-pamelazhao3-140b.wix-site-host.com/about` is intentionally kept **sealed and unread** as our Stage 5b Holdout Blind Test target.
  - `/programs`, `/work-with-aha`, authenticated `/log-in` states, dark color scheme (`prefers-color-scheme: dark`), and print stylesheets were not captured on the reference (`Unknown`).
- **Untrusted Data Guardrail:** All text/DOM from the reference URL was treated strictly as visual measurement data; known reference defects (`info@learninginc.org` typo, `#` dead links) are explicitly rejected and replaced by Aha Learning's verified Milestone 1 compliance baseline (`Info@ahalearninginc.org`, NJDPA A5328 zero-ad-tech architecture, H1/H2 gates).

---

## 2. Visual Parameters (`Measured`)

### 2.1 Palette & Usage Scope

| Token | Hex / Value | Usage Scope & Constraint | Provenance (`page \| viewport \| state \| selector`) |
|---|---|---|---|
| `canvas` | `#FFFFFF` | Primary page background, top header, program cards, consultation strip, form card, desktop hero CTA button | `Measured` (`ref-home \| 1440x900 \| default \| body, header.site-header, article.program-card, a.btn.btn-light`) |
| `surface_sage` | `#F6F8F5` | Alternating subtle tonal section band (Programs showcase); separates sections without heavy borders or shadows | `Measured` (`ref-home \| 1440x900 \| default \| section.section.section-programs`) |
| `surface_footer` | `#F4F6F3` | Airy light botanical footer canvas (replaces dark heavy footer) | `Measured` (`ref-home \| 375x812, 1440x900 \| default \| footer.site-footer`) |
| `primary` | `#123F32` | Deep pine structural brand color: primary CTA buttons, desktop hero backdrop, 50/50 split CTA panel, display headings (`H1` mobile, `H2`, `H3`), active nav underline, outline button border | `Measured` (`ref-home \| 1440x900 \| default \| a.btn.btn-primary, section.hero, div.cta-panel, h2.section-title`) |
| `primary_hover` | `#275E4D` | Primary CTA `:hover` background & border shift (clean tonal lift, zero shadow) | `Measured` (`ref-home \| 1440x900 \| hover \| a.btn.btn-primary`) |
| `ink` | `#183F34` | Primary body copy, footer headings, sub-eyebrows (`Our Vision` / `Our Mission`), footer links | `Measured` (`ref-home \| 1440x900 \| default \| body, p.eyebrow.eyebrow-gold, h2.footer-heading`) |
| `ink_muted` | `#647069` | Secondary descriptions, tracked uppercase section eyebrows (`ABOUT AHA LEARNING`, `OUR PROGRAMS`), card subtitles, form notes | `Measured` (`ref-home \| 1440x900 \| default \| p.eyebrow, p.section-lead, p.program-kind, p.form-note`) |
| `accent_gold` | `#E9C756` | Surgical focal highlight ONLY: hero accent word (`"aha."`), `:focus-visible` ring (`3px solid #E9C756`, offset `3px`), numbered ledger indices (`01`–`04`), tiny square checklist bullets — NEVER large surface fills | `Measured` (`ref-home \| 1440x900 \| focus-visible \| a, button` & `Measured (screenshot pixels)` on hero `"aha."` / `01–04`) |
| `accent_gold_deep` | `#C8A12E` | Mobile outline-link bottom underline (`2px solid #C8A12E`) for accessible contrast on white | `Measured` (`ref-home \| 375x812 \| default \| a.btn.btn-outline`) |
| `rule` | `#DFE5DF` | Crisp `1px solid` structural hairlines dividing vision grid, consultation strip, program cards, approach ledger rows, and footer bands | `Measured` (`ref-home \| 1440x900 \| default \| div.vision-grid, div.consult-strip`) |

### 2.2 Typography Scale & Wrapping

| Role | Font Stack | Size (Desktop / Mobile) | Weight | Line-Height | Tracking / Transform | Color | Observed Measure & Lines | Provenance |
|---|---|---|---:|---|---|---|---|---|
| `H1` (Hero Display) | `Arial, Helvetica, sans-serif` | `54px` / `34px` | `800` | `1.08` (`58.32px` / `36.72px`) | `normal` / `none` | `#FFFFFF` (desktop) / `#123F32` (mobile) | `520px` / 2 lines (desktop); `335px` / 2 lines (mobile) | `Measured` (`ref-home \| 1440x900, 375x812 \| default \| h1`) |
| `H2` (Section Title) | `Arial, Helvetica, sans-serif` | `40px` / `30px` | `800` | `1.15` (`46px` / `34.5px`) | `normal` / `none` | `#123F32` | Full container centered or left-aligned; 2 lines | `Measured` (`ref-home \| 1440x900, 375x812 \| default \| h2.section-title`) |
| `H2` (Split Dark CTA) | `Arial, Helvetica, sans-serif` | `38px` / `28px` | `800` | `1.15` (`43.7px` / `32.2px`) | `normal` / `none` | `#FFFFFF` | `460px` / 2 lines (desktop) | `Measured` (`ref-home \| 1440x900, 375x812 \| default \| div.cta-panel h2`) |
| `H3` (Card Title) | `Arial, Helvetica, sans-serif` | `22px` / `22px` | `800` | `normal` (~`1.2`) | `normal` / `none` | `#123F32` | 1 line desktop / 2 lines mobile | `Measured` (`ref-home \| 1440x900, 375x812 \| default \| article.program-card h3`) |
| `Eyebrow` (Section) | `Arial, Helvetica, sans-serif` | `12px` / `12px` | `700` | `normal` | `2.64px` (`0.22em`) / `uppercase` | `#647069` | 1 line | `Measured` (`ref-home \| 1440x900 \| default \| p.eyebrow`) |
| `Eyebrow` (Subhead) | `Arial, Helvetica, sans-serif` | `16px` / `16px` | `700` | `1.7` (`27.2px`) | `3.52px` (`0.22em`) / `uppercase` | `#183F34` | 1 line (`OUR VISION`, `OUR MISSION`) | `Measured` (`ref-home \| 1440x900 \| default \| p.eyebrow.eyebrow-gold`) |
| `Meta / Kind` | `Arial, Helvetica, sans-serif` | `11px` | `700` | `normal` | `3.08px` (`0.28em`) / `uppercase` | `#647069` | 1 line (`ONLINE`) | `Measured` (`ref-home \| 1440x900 \| default \| p.program-kind`) |
| `Hero Body` | `Arial, Helvetica, sans-serif` | `17px` / `17px` | `400` | `1.65` (`28.05px`) | `normal` | `rgba(255,255,255,0.92)` / `#647069` | `480px` / 2 lines desktop; 3 lines mobile | `Measured` (`ref-home \| 1440x900, 375x812 \| default \| section.hero p`) |
| `Section Lead / Body` | `Arial, Helvetica, sans-serif` | `16px` / `16px` | `400` | `1.6` (`25.6px`) | `normal` | `#647069` / `#183F34` | `640px` centered / 2 lines | `Measured` (`ref-home \| 1440x900 \| default \| p.section-lead`) |
| `Nav Link` | `Arial, Helvetica, sans-serif` | `15px` | `600` | `normal` | `normal` | `#123F32` | 1 line, `padding: 6px 0`, active bottom underline | `Measured` (`ref-home \| 1440x900 \| default \| header nav a`) |
| `Primary / Outline CTA` | `Arial, Helvetica, sans-serif` | `15px` | `700` | `18px` (`1.2`) | `normal` | `#FFFFFF` on `#123F32`, `#123F32` on `#FFFFFF` | `padding: 14px 28px` (`12px 24px` header), `border: 2px solid`, `radius: 12px` | `Measured` (`ref-home \| 1440x900 \| default \| a.btn.*`) |
| `Footer Heading` | `Arial, Helvetica, sans-serif` | `13px` | `800` | `normal` | `2.34px` (`0.18em`) / `uppercase` | `#183F34` | 1 line | `Measured` (`ref-home \| 1440x900 \| default \| h2.footer-heading`) |

- **Cross-OS Font Portability (`Measured`):** `fonts.portabilityRisk: "low"`, `hasOsLockedFonts: false`, `loadedWebfonts: []` — pure zero-external-request system sans-serif stack, 100% compatible with our Milestone 1 strict `font-src 'self'` CSP!

### 2.3 Layout Grid, Spacing & Container Rhythm

| Dimension | Measured Value (`1440x900` / `768x1024` / `375x812`) | Provenance |
|---|---|---|
| Container Max-Width & Gutters | `1180px` (`x=130`, `130px` gutters) / `688px` (`40px` gutters) / `335px` (`20px` gutters) | `Measured` (`div.container.header-inner`) |
| Header Height & Alignment | `82px` (`padding: 18px 0`, `gap: 24px`, `flex`, `space-between`, `align-items: center`) / `138px` (stacked CTA bar) / `72px` top + `50px` full-width CTA bar | `Measured` (`header.site-header`, `div.container.header-inner`) |
| Hero Band Height | `519px` full-bleed dark media band (`y=82..601`) on desktop; card-photo-over-white-copy on `375px` (`border-radius: 16px` media) | `Measured` (`section.hero`, `img.hero-photo`) |
| Section Vertical Padding | `96px 0` desktop; `64px 0` tablet & mobile | `Measured` (`section.section.section-about`) |
| 2-Col Vision Grid | `grid-template-columns: 1fr 1fr` (`558px 558px`), `gap: 64px`, `padding-top: 44px`, `border-top: 1px solid #DFE5DF`; collapses to `1fr` (`gap: 36px`) on tablet/mobile | `Measured` (`div.vision-grid`) |
| 3-Col Program Grid | `grid-template-columns: repeat(3, 1fr)` (`374.66px × 3`), `gap: 28px`, card height ~`325px`; collapses to `1fr` on tablet/mobile | `Measured` (`div.program-grid`) |
| Consultation Strip | `flex`, `justify-content: center`, `align-items: center`, `gap: 40px`, `padding: 28px 40px`, `border: 1px solid #DFE5DF`, `border-radius: 16px`, `#FFFFFF` fill inside `#F6F8F5` band | `Measured` (`div.consult-strip`) |

---

## 3. Design Laws (`Inferred`)

1. **Law 1 — Luminous White-and-Sage Breathing Rhythm (Zero Heavy Chrome):**
   - **Rule:** Alternate pure white (`#FFFFFF`) sections with soft botanical sage (`#F6F8F5`) bands and a light `#F4F6F3` footer, reserving dark pine (`#123F32`) strictly for the desktop hero backdrop, 50/50 editorial split CTA panels, and primary action buttons.
   - **Evidence:** `body`/`section-about`/`section-approach` (`#FFFFFF`), `section-programs` (`#F6F8F5`), `footer.site-footer` (`#F4F6F3`), `section.hero`/`div.cta-panel`/`a.btn-primary` (`#123F32`).
   - **Holding Condition:** Holds across both home and inner pages; inner pages without hero photography use a compact `#123F32` editorial header band OR clean `#FFFFFF` eyebrow+H1 band separated by `1px solid #DFE5DF`.
   - **Exceptions:** Mobile hero (`375px`) flips to `#FFFFFF` canvas with `#123F32` display text below a `16px`-rounded visual frame so mobile above-the-fold stays airy and legible.
2. **Law 2 — Flat Hairline Containment (Zero Elevation, Zero Gradients):**
   - **Rule:** Every card, strip, form container, and ledger row separates from its surface using `1px solid #DFE5DF` hairlines and `16px` container radii (`12px` buttons), never `box-shadow` or CSS gradients.
   - **Evidence:** `omissions.zeroBoxShadows: true`, `omissions.zeroGradients: true`, `div.vision-grid` (`border-top: 1px solid #DFE5DF`), `div.consult-strip` (`border: 1px solid #DFE5DF`, `radius: 16px`), `article.program-card` (`#FFFFFF` on `#F6F8F5` with `1px` hairline).
   - **Holding Condition:** Hard invariant across all pages, cards, tables, modals, and forms.
   - **Exceptions:** Modal backdrops use a flat semi-opaque scrim (`rgba(18, 63, 50, 0.56)`), never drop shadows.
3. **Law 3 — Surgical Gold Punctuation:**
   - **Rule:** Restrict `#E9C756` (and deeper `#C8A12E` on light backgrounds) strictly to focal punctuation: one hero accent word (`"aha."`), numbered ledger indices (`01–04`), `6px` square checklist markers, `:focus-visible` outlines (`3px solid #E9C756`), and mobile outline-link bottom underlines.
   - **Evidence:** `interactions.focusVisible` (`3px solid rgb(233, 199, 86)`), hero accent word, approach `01–04` numerals, form checklist dots, mobile `a.btn.btn-outline` (`border-bottom: 2px solid #C8A12E`).
   - **Holding Condition:** Never use gold as a full-section background or large card fill.
   - **Exceptions:** Subtle warm gold tint (`#FDF9EC` with `#E9C756` hairline) may frame high-priority H1/H2 legal governance notices as a `Target Decision`.
4. **Law 4 — Tracked Uppercase Eyebrow + Bold Tight Sans Headline Pairing:**
   - **Rule:** Every major section opens with a `12px` uppercase tracked (`0.22em`) `#647069` eyebrow directly above an `800`-weight `#123F32` tight-leading (`1.08–1.15`) sans-serif heading (`40px` desktop / `30px` mobile).
   - **Evidence:** `p.eyebrow` + `h2.section-title` across About, Programs, Approach, Split CTA, and Consultation sections.
   - **Holding Condition:** Holds on centered statements (About, Programs) and left-aligned split sections (Approach, Consultation, inner page headers).
5. **Law 5 — Numbered Ledger & Hairline Table Grammar:**
   - **Rule:** Sequential principles, curricula, or specification rows present as horizontal hairline-divided ledger rows (`border-top: 1px solid #DFE5DF`) with a left metadata/index column (`~30%`, gold `01–04` + bold `#123F32` label) and a right content column (`~70%`, bold subhead + muted `#647069` body). Numeric/tuition columns right-align with `font-variant-numeric: tabular-nums`.
   - **Evidence:** `OUR APPROACH` (`01 Plan` through `04 Give back`) rows in `viewport-1440x900-full.png`.
   - **Holding Condition:** Ideal for program tracks, schedules, QuickBooks payment ledgers, and compliance tables.
6. **Law 6 — Clean Underline Navigation & Crisp Button Hierarchy:**
   - **Rule:** Primary navigation links sit on pure white `#FFFFFF` with `0px` fill and a crisp bottom underline on the active route (`Home`); only ONE high-emphasis dark pine `#123F32` (`12px` radius) action button anchors the right edge of the header. On mobile (`375px`), primary action buttons stretch full-width (`width: 100%`) while the hero secondary CTA becomes an intrinsic-width `#123F32` pill (`radius: 999px`) and outline links simplify to gold-underlined text links.
   - **Evidence:** `header.site-header`, `a.btn.btn-primary` (`335px` on `375px`), `a.btn.btn-light` (`189px`, `radius: 999px` on `375px`), `a.btn.btn-outline` (`border-bottom: 2px solid #C8A12E` on `375px`).

---

## 4. Imagery, Graphics & Motion Direction

- **Imagery Discipline (`Measured` + `Target Decision`):** The reference pairs full-bleed warm human-learning photography (`519px` desktop hero & 50/50 split CTA left column, with rounded `16px` framing on mobile) against crisp flat editorial typography. **IP & CSP Target Decision:** Because our M1 PoC enforces zero third-party external image URLs (`img-src 'self' data:`) and zero unowned stock photos, we author bespoke, high-craft **in-house SVG editorial compositions** (geometric warmth + clean classroom/learning motif with `#123F32` / `#1D5645` / `#E9C756` brand materiality, zero external URLs) while preserving exact aspect ratios and split-band proportions — ready for Aha Learning's owned photography drop-in post-H1!
- **Motion Character (`Measured`):** Ultra-restrained (`transitionDuration: 0s` on nav/buttons, clean instant/150ms hover fill shift `#123F32 -> #275E4D`, zero scroll parallax, zero floating reveals). Honors `prefers-reduced-motion: reduce` with identical static clarity.

---

## 5. Deliberate Omissions (Negative Constraints)

| Omitted Pattern | Evidence | Classification |
|---|---|---|
| **Zero `box-shadow` across all cards, buttons, headers, forms** | `omissions.zeroBoxShadows: true` (`nonNoneShadowSamples: []`) | **Hard Invariant** |
| **Zero CSS gradients (`linear-gradient` / `radial-gradient`)** | `omissions.zeroGradients: true` (`gradientSamples: []`) | **Hard Invariant** |
| **No heavy dark full-width footer** | `footer.site-footer` background `#F4F6F3` | **Hard Invariant** |
| **No filled pill nav items** | `header nav a` has transparent background + bottom underline active state | **Hard Invariant** |
| **No multi-badge clutter inside cards or hero** | Program cards use single tracked uppercase `11px` `.program-kind` line instead of pill stacks | **Adaptable** (use minimal 1-line tracked metadata tags on dense schedule cards) |
| **No secondary competing accent colors** | Strictly `#123F32` pine + `#E9C756`/`#C8A12E` gold + neutral sage-grays | **Hard Invariant** (semantic error `#AD2E2E` only on form validation states) |
| **No external webfonts** | `loadedWebfonts: []`, pure cross-OS sans-serif | **Hard Invariant** (also enforces strict M1 CSP `font-src 'self'`) |

---

## 6. Unknowns, Evidence Gaps & Derived Target Defaults

| Dimension | Status | Derived Target Default (`Target Decision`) |
|---|---|---|
| Inner-page layout grammar (`/about`, `/programs`) | `Unknown` *(intentionally sealed for Stage 5b Holdout Blind Test)* | Derived from Laws 1–6: white `#FFFFFF` or compact `#123F32` intro header + `1180px` hairline-divided sections + `#F6F8F5` alternating bands + `#F4F6F3` footer. |
| Dense interactive schedule filters & modal dialogs | `Unknown` *(absent on reference home)* | Flat `1px solid #DFE5DF` filter buttons (active `#123F32` fill, `12px` radius, zero shadow) + flat `#FFFFFF` `16px`-radius modal on `rgba(18,63,50,0.56)` scrim. |
| Form validation & error states | `Unknown` | Clean `1.5px solid #AD2E2E` field border + inline accessible `role="alert"` message (no shadows). |
| Dark mode (`prefers-color-scheme: dark`) | `Unknown` | Light editorial theme only (matches reference). |
| `320px` narrow viewport wrapping | `Unknown` *(tested `375px`, not `320px` on ref)* | Clamp display H1 (`clamp(2rem, 5vw, 3.375rem)`), `min-width: 0` on all grid children, horizontal scroll wrappers on dense tables. |

---

## 7. Target Token Mapping (`Target Decision` — For Aha Learning M1 PoC)

| Reference Token | Target CSS Custom Property (`site/assets/styles.css`) | Value | Adjustment Rationale |
|---|---|---|---|
| `canvas` | `--canvas` / `--paper` | `#FFFFFF` | Exact match; replaces legacy `#F8F6F0` cream canvas |
| `surface_sage` | `--surface-sage` / `--cream` | `#F6F8F5` | Exact match; alternating tonal section band |
| `surface_footer` | `--surface-footer` | `#F4F6F3` | Exact match; replaces heavy dark footer |
| `primary` | `--forest` / `--forest-deep` | `#123F32` / `#0E3227` | Exact `#123F32` match (`#0E3227` deep tone only for high-contrast text) |
| `primary_hover` | `--emerald` | `#275E4D` | Exact measured `:hover` state |
| `ink` | `--ink` | `#183F34` | Exact match (11.7:1 contrast on `#FFFFFF`, exceeds WCAG AAA) |
| `ink_muted` | `--slate` | `#526058` *(Target Decision: darkened slightly from `#647069`)* | `#647069` is `4.95:1` on `#FFFFFF` and `4.64:1` on `#F6F8F5` (passes AA); darkening slightly to `#526058` ensures `>= 6.1:1` crispness across bilingual CJK+EN body copy! |
| `accent_gold` | `--gold` / `--gold-deep` | `#E9C756` / `#B58E1D` | `#E9C756` on `#123F32` dark surfaces & `:focus-visible`; `#B58E1D` for ledger numerals & underlines on white |
| `rule` | `--line` | `#DFE5DF` | Exact measured hairline divider |
| `display` & `body` | `--font-sans` / `--font-display` | `Arial, Helvetica, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', sans-serif` | Exact measured cross-OS sans + native macOS/iOS CJK fallback for bilingual `/payment` & `/agreements` |
| `radius` | `--radius-sm` / `--radius-md` / `--radius-lg` | `8px` / `12px` / `16px` | Exact measured radii (`12px` buttons, `16px` cards/media) |
| `shadow` | `--shadow-none` | `none` | Hard invariant (`zeroBoxShadows: true`) |

---

## 8. Validated Adjustments Log (Post-Stage 3 Calibration)

- **Calibration Artifact:** Isolated partial clone of `1440x900` first fold (`Header + Hero + About Opening`) compared via `scripts/diff_screenshots.mjs` (`v1 -> v2`).
- **Measured Improvement (`v1 -> v2`):**
  - Band 0 (`y=0..225` Header + Top Hero): `mismatchPct` dropped `54.77% -> 53.06%`, `meanAbsChannelDelta` dropped **`33.58 -> 30.16` (-10.2%)**; total mismatched pixels reduced by **-5,540 px** (`48.77% -> 48.34%`).
  - Band 3 (`y=675..900` About Statement + Hairline): **`5.52%` mismatch** (structural rail, typography scale, and `1px solid #DFE5DF` hairline verified locked).
- **Root-Cause Rule Corrections Back-Propagated:**
  1. **Header Nav Button Specificity Invariant:** `.site-nav a` MUST be scoped as `.site-nav a:not(.btn)` so primary CTA button `.btn-primary` retains `#FFFFFF` text and `12px 24px` padding (`227x46px` pixel-exact match in `v2`).
  2. **Desktop Nav Gap:** Measured optimal horizontal link spacing is `40px` across the `737px` right-aligned nav rail.
  3. **Hero Vertical Anchor:** `padding-top: 120px` inside the `519px` hero places `H1` at `y=202`, body at `y=343`, and white CTA at `y=431` (exact pixel lock on `Explore Programs` button).
  4. **Irreducible Delta Logged:** Remaining ~48% pixel mismatch in Bands 0–2 is strictly the unowned photographic hero image vs. flat neutral placeholder backdrop — intentionally NOT overfit.

## 9. Post-Stage 5 Visual Verification & Blind-Test Coverage Note

- **Target Transfer Verified (`Adapted` Direction on M1 PoC):** Confirmed `zeroBoxShadows: true`, `zeroGradients: true`, `hasHorizontalOverflow: false` across `1440x900`, `375x812`, and `320x568`, `brokenImages: []`, `consoleErrors: []`, and **386/386** M1 Compliance Sentinel assertions passing.
- **Additional Invariant Added:** `.split-cta-panel .btn-outline` must share `.hero .btn-outline`'s crisp `#FFFFFF` border/text rule on `#123F32` dark surfaces.
- **Holdout Blind Test Coverage:** Phase 1 prediction sealed (`blind-test/prediction-manifest.json`), but Phase 2 reveal returned `HTTP 404` on `/about` (single-page Wix Headless prototype) — recorded honestly as `Blind Test: Not Executed (reference coverage limited)`.
