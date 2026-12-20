# Vendor Compliance & Written Assurance Outreach Pack (`16 C.F.R. § 312.8(c)` & NJDPA A5328)

> **GOVERNANCE NOTICE:** These five formal vendor compliance letters are drafted by `Ahalearning Inc.` internal systems & compliance operations for **review and dispatch approval by External Licensed US Counsel** prior to transmission (`HARD STOP GATE H1` checklist item `vendor_312_8c_dispatched`). All official vendor responses must be returned to **`Info@ahalearninginc.org`** and archived in `Ahalearning Inc.`'s compliance repository.

---

## Dispatch & Assurance Tracking Matrix

| # | Vendor | Scope / Account Reference | Primary Statutory Driver | Target Response SLA | Dispatch Date | Ticket / Case ID | Written Assurance Received |
|---|---|---|---|---|---|---|---|
| 1 | **Sawyer for Business** | `hisawyer.com/aha-learning-inc` (`location_id[]=47110`) + Brighter Bee NJ consolidation | **NJDPA + A5328 (P0 Active Pixel Remediation)** & `16 C.F.R. § 312.8(c)` | **5 Business Days** (Pixel Disablement) / 10 Business Days (Full Assurance) | Pending H1 | Pending | Pending |
| 2 | **Course Pod** | JJonline (`jjonlineedu.com`) & Learning Peers (`learningpeers.net`) live K–12 classrooms + 100% session recordings | `16 C.F.R. § 312.8(c)` (Amended COPPA `90 FR 16918`) & NJDPA A5328 | 10 Business Days | Pending H1 | Pending | Pending |
| 3 | **`key.us`** | Cross-border RMB tuition rail (`https://key.us/s/YBeyzzNmba`) — Alipay / WeChat Pay | `16 C.F.R. § 312.8(c)`, NJDPA Data Minimization & PCI-DSS | 10 Business Days | Pending H1 | Pending | Pending |
| 4 | **Zeffy** | 501(c)(3) $0-fee adult donor checkout (`ahalearninginc.org/donate`) | NJDPA A5328 Zero-Ad-Tech Verification & IRS 501(c)(3) Receipt Compliance | 10 Business Days | Pending H1 | Pending | Pending |
| 5 | **Cloudflare** | Edge hosting (Cloudflare Pages), Workers (`/api/receipt`), DNS & TLS | NJDPA Processor Addendum (DPA) & `16 C.F.R. § 312.8(c)` | 10 Business Days | Pending H1 | Pending | Pending |

---

## Letter 1: Sawyer for Business (URGENT NJDPA A5328 Pixel Disablement + `16 C.F.R. § 312.8(c)` Written Assurance)

**To:** Legal, Privacy & Trust Compliance Team, Sawyer for Business (`hisawyer.com`)  
**From:** Ahalearning Inc. (IRS 501(c)(3) Public Charity, EIN `92-2493977`)  
**Account Reference:** `https://www.hisawyer.com/aha-learning-inc` (`location_id[]=47110`)  
**Return Correspondence:** `Info@ahalearninginc.org` (Attn: President Lin Chen & Privacy Compliance)  
**Subject:** URGENT Compliance Request — Immediate Disablement of Google Ads Remarketing & GTM Pixels (`AW-664739890`, `AW-832588953`) Under NJDPA A5328 and Request for Written Data Security Assurances (`16 C.F.R. § 312.8(c)`)

Dear Sawyer Privacy & Legal Compliance Team,

**Ahalearning Inc.** (EIN `92-2493977`) is a 501(c)(3) nonprofit education organization delivering K–12 enrichment programs online and in-person in **Jersey City, New Jersey** (including our upcoming catalog consolidation for **Brighter Bee Academy**, 251 Washington Street, Jersey City, NJ 07302). We currently utilize **Sawyer for Business** under account `hisawyer.com/aha-learning-inc` (`location_id[]=47110`) for parent-initiated student enrollment and class registration.

### Part 1: Urgent Request for Immediate Ad-Tech & Remarketing Pixel Disablement (NJDPA + A5328)

During a live network compliance audit of our website (`https://ahalearninginc.org`) on December 19, 2026, we observed that embedded `hisawyer.com` schedule widgets (`location_id[]=47110`) on our K–12 program pages (`/register`, `/math`, `/english`, `/chinese-storytime`, `/chinese-special-events`) initiate third-party advertising and remarketing requests, specifically:

- `googletagmanager.com` (Google Tag Manager)
- `googleadservices.com`
- `google.com/rmkt/collect`
- Google Ads Remarketing conversion/audience IDs **`AW-664739890`** and **`AW-832588953`**
- An ad-personalization cookie consent banner inside the embedded schedule frame

Under the **New Jersey Data Privacy Act (NJDPA)** as amended by **Assembly Bill A5328** (enacted June 30, 2026; statutory 30-day cure period expired July 1, 2026), **nonprofit organizations are not exempt**, and A5328 imposes a **zero-threshold prohibition** on selling or licensing sensitive data — explicitly including personal data of a known child under age 13 — with no consent exception and civil penalties of up to **$50,000 per record**.

Accordingly, **Ahalearning Inc. formally requests that Sawyer immediately and permanently disable** all third-party advertising, behavioral remarketing, cross-site profiling, Google Tag Manager containers, and Google Ads pixels (`AW-664739890`, `AW-832588953`, `googleadservices.com`, `google.com/rmkt/collect`, Meta, TikTok, or DoubleClick tags) across all `hisawyer.com/aha-learning-inc` schedule views, widgets, and checkout flows, and confirm completion in writing within **five (5) business days**.

*Architectural Interim Measure:* Pending Sawyer's written confirmation and our automated Playwright network verification, `Ahalearning Inc.` is removing all embedded `hisawyer.com` iframes from our websites and transitioning to native zero-tracker static schedule cards with an explicit **Parent/Guardian-Only** external checkout handoff.

### Part 2: Mandatory Six-Point Written Security Assurances (`16 C.F.R. § 312.8(c)` & NJDPA)

In accordance with the **FTC Amended COPPA Rule (`90 FR 16918`, mandatory April 22, 2026), specifically `16 C.F.R. § 312.8(c)`**, and our data-processor governance obligations under the **NJDPA**, please provide written confirmation (or execute an attached Data Processing Addendum) addressing all six points below within **ten (10) business days**:

1. **Zero Advertising & Zero Child Profiling Commitment:** Written confirmation that Sawyer does not sell, share, license, or disclose student or child personal information collected under `Ahalearning Inc.`'s account to any third-party advertising network, data broker, or cross-context behavioral advertising platform, and that all ad-tech pixels have been permanently disabled for our organization's pages and widgets.
2. **Written Information Security Controls (`16 C.F.R. § 312.8(c)`):** Written confirmation that Sawyer maintains reasonable and appropriate administrative, technical, and physical safeguards protecting the confidentiality, security, and integrity of parent and student data — including TLS 1.2+ encryption in transit, AES-256 (or equivalent) encryption at rest, role-based access controls, PCI-DSS compliance for payment flows, and current **SOC 2 Type II** (or equivalent independent security attestation / security whitepaper).
3. **Explicit Data Retention & Deletion SLA:** Written specification of Sawyer's standard retention period for student profiles, waivers, health/allergy notes, and enrollment records (confirming no indefinite retention), together with a binding deletion SLA (e.g., **within 30 calendar days**) upon written deletion request from `Ahalearning Inc.` or a verified parent/guardian.
4. **Zero AI Model Training Representation:** Written confirmation that Sawyer will never use student personal data, parent communications, waiver responses, or enrollment metadata from `Ahalearning Inc.` to train, fine-tune, or evaluate general-purpose or third-party AI/machine-learning models.
5. **Sub-Processor Disclosure & Change Notification:** A current list (or authoritative public URL) of all downstream sub-processors authorized to process `Ahalearning Inc.` parent and student data, together with Sawyer's advance notification mechanism before adding or replacing sub-processors.
6. **Data Breach / Security Incident Notification SLA:** Written commitment to notify `Ahalearning Inc.` at `Info@ahalearninginc.org` without undue delay — and no later than **seventy-two (72) hours** — upon becoming aware of any confirmed unauthorized access, disclosure, or security incident affecting `Ahalearning Inc.` data.

Please direct your written confirmation, updated DPA/security documentation, and confirmation of pixel disablement for `location_id[]=47110` to **`Info@ahalearninginc.org`**.

Sincerely,

**Lin Chen**  
President, Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
Official Contact: `Info@ahalearninginc.org` | `https://ahalearninginc.org`

---

## Letter 2: Course Pod (`16 C.F.R. § 312.8(c)` Written Security, K–12 Recording Retention TTL & Zero-AI-Training Assurance)

**To:** Legal, Privacy & Security Compliance Team, Course Pod  
**From:** Ahalearning Inc. (IRS 501(c)(3) Public Charity, EIN `92-2493977`)  
**Programs Covered:** **JJonline (`jjonlineedu.com` / 京京中文)** and **Learning Peers (`learningpeers.net`)** K–12 Live Classrooms & Mobile/Tablet Applications  
**Return Correspondence:** `Info@ahalearninginc.org` (Attn: President Lin Chen & Privacy Compliance)  
**Subject:** Request for Written Security Assurances (`16 C.F.R. § 312.8(c)`), K–12 Live Session Recording Retention/Deletion TTL & Zero-AI-Training Confirmation

Dear Course Pod Privacy & Security Team,

**Ahalearning Inc.** (EIN `92-2493977`) relies on **Course Pod** as the live online classroom and mobile/tablet learning environment for two K–12 education programs: **JJonline (`jjonlineedu.com`)** and **Learning Peers (`learningpeers.net`)**. Because Course Pod transmits, processes, and stores live audio, video, chat, and instructional materials involving minor students under age 13 and ages 13–17 — including **100% live session recordings** used for child safety and instructional quality assurance — `Ahalearning Inc.` must maintain documented vendor compliance records under the **FTC Amended COPPA Rule (`90 FR 16918`, `16 C.F.R. § 312.8(c)`)** and the **New Jersey Data Privacy Act (NJDPA + A5328)**.

Please provide written confirmation (or your executed Data Processing Addendum and security documentation) addressing each of the six compliance requirements below within **ten (10) business days**:

1. **Zero Advertising & Zero Child Profiling Commitment:** Written confirmation that Course Pod web, iOS, and Android classroom applications serving `Ahalearning Inc.` load **zero** third-party advertising SDKs, remarketing pixels (Google Ads, Meta, TikTok, DoubleClick), or cross-app behavioral trackers, and never sell, license, or share student audio, video, device identifiers, or usage logs with advertising partners or data brokers.
2. **Written Information Security Controls (`16 C.F.R. § 312.8(c)`):** Written confirmation of Course Pod's technical and organizational safeguards for live K–12 sessions and stored recordings, including:
   - End-to-end or transport encryption (TLS 1.2+ / SRTP) for real-time audio/video streams;
   - Strong encryption at rest (AES-256 or equivalent) for recorded video files, chat logs, and student profiles;
   - Strict role-based access controls (RBAC) preventing unauthorized downloading, public link sharing, or cross-student viewing of K–12 session recordings;
   - Current SOC 2 Type II, ISO 27001, or equivalent independent security architecture documentation.
3. **Explicit Live Session Recording Retention & Automated Deletion TTL:** Written confirmation of:
   - Exact storage region(s) where `Ahalearning Inc.` session recordings are hosted;
   - Configurable **automated deletion TTL** (e.g., automatic hard purge after 30, 60, or 90 days, or at semester close) ensuring **zero indefinite retention** of student video/audio in compliance with Amended COPPA `90 FR 16918`;
   - Binding SLA (e.g., **within 30 calendar days**, including backup expiration window) to permanently erase specific student recordings or accounts upon written request from `Ahalearning Inc.` or a verified parent/guardian.
4. **Zero AI Model Training Representation:** Explicit written representation that Course Pod and its sub-processors **never** use student audio, video, facial/voice biometrics, live captions, transcripts, homework submissions, or tutor-student chats from `Ahalearning Inc.` to train, fine-tune, or improve any AI or machine-learning model (internal or third-party).
5. **Sub-Processor Disclosure & Change Notification:** A complete list of downstream infrastructure, cloud video, storage, and transcription sub-processors handling `Ahalearning Inc.` student data, along with advance notice procedures prior to onboarding new sub-processors.
6. **Data Breach / Security Incident Notification SLA:** Written commitment to notify `Ahalearning Inc.` at `Info@ahalearninginc.org` within **seventy-two (72) hours** of discovering any confirmed security breach or unauthorized exposure affecting `Ahalearning Inc.` student accounts or classroom recordings.

Please send your written response, recording-TTL configuration instructions, and DPA/security pack to **`Info@ahalearninginc.org`**.

Sincerely,

**Lin Chen**  
President, Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
Official Contact: `Info@ahalearninginc.org` | `https://ahalearninginc.org`

---

## Letter 3: `key.us` (Cross-Border Alipay / WeChat Pay RMB Rail — PCI, Data Minimization & `§ 312.8(c)` Assurance)

**To:** Legal, Risk & Privacy Compliance Team, `key.us`  
**From:** Ahalearning Inc. (IRS 501(c)(3) Public Charity, EIN `92-2493977`)  
**Merchant / Payment Link Reference:** `https://key.us/s/YBeyzzNmba`  
**Return Correspondence:** `Info@ahalearninginc.org` (Attn: President Lin Chen & Privacy Compliance)  
**Subject:** Request for Written Data Security, Data Minimization & Privacy Compliance Assurances (`16 C.F.R. § 312.8(c)` & NJDPA A5328)

Dear `key.us` Compliance & Privacy Team,

**Ahalearning Inc.** (EIN `92-2493977`) is a US 501(c)(3) nonprofit education organization operating in New Jersey and online. We use **`key.us`** (`https://key.us/s/YBeyzzNmba`) exclusively as an **adult parent/guardian tuition payment rail** enabling families to pay program tuition in RMB via Alipay and WeChat Pay.

Although `key.us` is intended strictly for adult payers, payment references may occasionally reference student enrollment memos, and `Ahalearning Inc.` operates under strict US federal and New Jersey privacy governance (**NJDPA + A5328** and **FTC Amended COPPA `16 C.F.R. § 312.8(c)`** vendor due-diligence standards). To complete our annual vendor compliance file, please provide written confirmation addressing all six items below within **ten (10) business days**:

1. **Zero Advertising & Zero Child/Family Profiling Commitment:** Written confirmation that `key.us` payment pages (`https://key.us/s/YBeyzzNmba`) do not sell, license, or share payer or memo data with third-party advertising networks, remarketing pixels, or data brokers, and perform zero child profiling or cross-context behavioral tracking.
2. **Written Data Security & Payment Controls (`16 C.F.R. § 312.8(c)` & PCI-DSS):** Written confirmation of `key.us`'s current **PCI-DSS** compliance level, TLS 1.2+ encryption in transit, encryption at rest for transaction logs, access controls, and independent security audit status (e.g., SOC 2 / PCI Attestation of Compliance).
3. **Data Minimization, Retention & Deletion SLA:** Written confirmation that `key.us` collects strictly the minimum adult transaction data required to settle Alipay/WeChat Pay payments and satisfy AML/financial recordkeeping statutes, along with your documented retention schedule and deletion SLA (e.g., **within 30 calendar days** for non-statutorily-mandated personal data upon written request).
4. **Zero AI Model Training Representation:** Written confirmation that `key.us` does not use `Ahalearning Inc.` payer identities, payment memos, or transaction metadata to train general-purpose or third-party AI/ML models.
5. **Sub-Processor & Cross-Border Transfer Disclosure:** Written disclosure of the licensed acquiring entities, settlement gateways (Alipay / WeChat Pay intermediaries), and cloud sub-processors handling `Ahalearning Inc.` payment metadata, including jurisdictions where data is processed or stored and advance change-notice terms.
6. **Security Incident / Data Breach Notification SLA:** Written commitment to notify `Ahalearning Inc.` at `Info@ahalearninginc.org` within **seventy-two (72) hours** of discovering any confirmed unauthorized disclosure or security incident affecting `Ahalearning Inc.` merchant or payer records.

Please return your signed confirmation or compliance documentation to **`Info@ahalearninginc.org`**.

Sincerely,

**Lin Chen**  
President, Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
Official Contact: `Info@ahalearninginc.org` | `https://ahalearninginc.org`

---

## Letter 4: Zeffy (501(c)(3) $0-Fee Donation Platform — Zero Ad-Tech, Adult-Donor Posture & Written Security Assurance)

**To:** Legal, Privacy & Trust Team, Zeffy (`zeffy.com`)  
**From:** Ahalearning Inc. (IRS 501(c)(3) Public Charity, EIN `92-2493977`)  
**Integration Scope:** Embedded / Linked Adult-Donor-Only 501(c)(3) Donation Form on `https://ahalearninginc.org/donate`  
**Return Correspondence:** `Info@ahalearninginc.org` (Attn: President Lin Chen & Privacy Compliance)  
**Subject:** Request for Written Privacy, Zero-Ad-Tech Widget Verification & Security Assurances (NJDPA A5328 & 501(c)(3) Governance)

Dear Zeffy Privacy & Compliance Team,

**Ahalearning Inc.** (EIN `92-2493977`) is a 501(c)(3) nonprofit education organization deploying **Zeffy** on `https://ahalearninginc.org/donate` to process tax-deductible, 0%-fee adult charitable donations and generate automated IRS-compliant 501(c)(3) donation receipts.

Because `ahalearninginc.org` serves K–12 families in New Jersey — where **NJDPA + A5328** enforces a zero-threshold, **$50,000/record** prohibition on sensitive child data sales/sharing with **no nonprofit exemption** — we require written vendor verification that embedding or linking Zeffy on our domain introduces **zero** third-party advertising or cross-site remarketing leakage. Please confirm all six items below in writing within **ten (10) business days**:

1. **Zero Advertising, Zero Remarketing & Adult-Donor-Only Posture:** Written confirmation that Zeffy's hosted donation pages and embedded checkout forms do **not** load Google Ads remarketing pixels, Meta Pixel, TikTok Pixel, DoubleClick, or third-party behavioral ad trackers, and that Zeffy never sells, rents, licenses, or shares `Ahalearning Inc.` donor lists or visitor telemetry with advertising networks or data brokers.
2. **Written Information Security & Payment Controls:** Written confirmation of Zeffy's technical and organizational safeguards — including TLS 1.2+ encryption in transit, encryption at rest, **PCI-DSS** payment security (via Stripe/regulated processor), role-based administrative access controls, and current SOC 2 or equivalent security attestation — plus confirmation that automated tax receipts comply with IRS 501(c)(3) contemporaneous written acknowledgment standards (`IRC § 170(f)(8)`).
3. **Explicit Retention & Deletion SLA:** Written summary of donor data retention rules and Zeffy's binding deletion SLA (e.g., **within 30 calendar days** for non-statutory personal data) upon written request from `Ahalearning Inc.` or a donor exercising NJDPA data-subject rights.
4. **Zero AI Model Training Representation:** Written confirmation that Zeffy does not use `Ahalearning Inc.` donor records, donor correspondence, or nonprofit campaign data to train third-party or general-purpose AI/ML models.
5. **Sub-Processor Disclosure & Change Notification:** A current list (or authoritative public URL) of sub-processors processing `Ahalearning Inc.` donor and payment data, together with Zeffy's notification policy for sub-processor changes.
6. **Data Breach / Security Incident Notification SLA:** Written commitment to notify `Ahalearning Inc.` at `Info@ahalearninginc.org` within **seventy-two (72) hours** of discovering any confirmed security breach affecting `Ahalearning Inc.` donor or organizational data.

Please direct your written confirmation and standard DPA/security overview to **`Info@ahalearninginc.org`**.

Sincerely,

**Lin Chen**  
President, Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
Official Contact: `Info@ahalearninginc.org` | `https://ahalearninginc.org`

---

## Letter 5: Cloudflare (Edge Hosting, Workers & DNS — DPA, Zero-Ad-Tech & Written Security Assurance)

**To:** Privacy, Legal & Data Protection Compliance Team, Cloudflare, Inc. (`cloudflare.com`)  
**From:** Ahalearning Inc. (IRS 501(c)(3) Public Charity, EIN `92-2493977`)  
**Services Covered:** Cloudflare Pages (Static Edge Hosting for `ahalearninginc.org` & associated program routes), Cloudflare Workers (`/api/receipt` adult tuition receipt intake), DNS & Edge TLS/WAF  
**Return Correspondence:** `Info@ahalearninginc.org` (Attn: President Lin Chen & Privacy Compliance)  
**Subject:** Execution of Data Processing Addendum (US State Privacy / NJDPA) & Written Security Assurance Verification (`16 C.F.R. § 312.8(c)`)

Dear Cloudflare Privacy & Legal Compliance Team,

**Ahalearning Inc.** (EIN `92-2493977`) is a 501(c)(3) K–12 nonprofit education organization deploying its public web infrastructure on **Cloudflare Pages** and **Cloudflare Workers**. As part of our formal compliance governance under the **New Jersey Data Privacy Act (NJDPA + A5328)** and our **FTC Amended COPPA Rule (`90 FR 16918`, `16 C.F.R. § 312.8(c)`)** vendor assurance program, we are executing Cloudflare's standard **Customer Data Processing Addendum (DPA)** (including the US State Privacy Laws / NJDPA Processor Addendum) and documenting written verification of the six compliance controls below.

Please confirm in writing (or direct us to the exact countersigned DPA clauses and current trust-portal attestations) covering all six points within **ten (10) business days**:

1. **Zero Advertising & Zero Visitor Profiling Commitment:** Written confirmation (via DPA Processor commitments) that Cloudflare acts strictly as a service provider/processor for `Ahalearning Inc.`, injects **zero** third-party advertising, behavioral remarketing, or cross-site tracking scripts into Cloudflare Pages/Workers responses, and never sells, shares, or licenses visitor metadata or Worker payloads to advertising partners or data brokers.
2. **Written Information Security Controls (`16 C.F.R. § 312.8(c)`):** Confirmation of Cloudflare's current independent security certifications (**SOC 2 Type II**, **ISO/IEC 27001**, **ISO/IEC 27701**), edge encryption (TLS 1.2/1.3 with HSTS), encryption at rest for any KV/R2/D1 bindings if enabled, and access controls restricting Cloudflare personnel from accessing customer HTTP payloads.
3. **Minimal Edge Logging, Retention & Deletion SLA:** Written documentation of default transient edge log retention windows for Cloudflare Pages and Workers, confirmation that Worker request bodies (e.g., `/api/receipt` adult payment metadata) are not persisted by Cloudflare outside explicitly configured storage bindings, and binding deletion SLA (**within 30 calendar days** upon account or object deletion).
4. **Zero AI Model Training Representation:** Written confirmation that Cloudflare never uses `Ahalearning Inc.` HTTP traffic, static assets, edge logs, or Cloudflare Worker payloads to train generative or commercial AI/ML models.
5. **Sub-Processor Disclosure & Change Notification:** Authoritative reference to Cloudflare's published sub-processor list and subscription mechanism for advance notice of sub-processor updates under the DPA.
6. **Data Breach / Security Incident Notification SLA:** Written DPA commitment to notify `Ahalearning Inc.` at `Info@ahalearninginc.org` without undue delay — and within **seventy-two (72) hours** — of becoming aware of a confirmed Personal Data Breach affecting `Ahalearning Inc.` customer data.

Please return countersigned DPA confirmation and links to the current Trust Hub attestations to **`Info@ahalearninginc.org`**.

Sincerely,

**Lin Chen**  
President, Ahalearning Inc. (501(c)(3), EIN `92-2493977`)  
Official Contact: `Info@ahalearninginc.org` | `https://ahalearninginc.org`
