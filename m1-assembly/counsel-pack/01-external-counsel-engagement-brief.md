# 外部持牌律师委托简报 / External Licensed Counsel Engagement Brief

> **GOVERNANCE NOTICE — STRICT LEGAL vs. ENGINEERING SEPARATION / 治理声明（法务与工程严格分权）**  
> **中文：** 本文件由 `Ahalearning Inc.` 内部首席架构师团队基于 2026 年 12 月 19 日现网实测证据汇编，**仅作为事实与技术证据交底材料**提交美国持牌隐私、非营利及劳工执业律师审阅。本文件不构成任何法律意见，工程团队绝不越权起草最终法律条款。所有面向公众发布的隐私政策、服务条款、家长可验证同意（VPC）与课堂录像授权、退费政策、肖像授权书及未成年导师条款，在技术上均被锁定在 **`HARD STOP GATE H1`**（`m1-assembly/gates/h1-counsel-signoff.json`）之后，未获外部持牌律师书面签核前严禁推送生产环境。  
> **English:** This briefing is an empirical technical and factual intake package prepared by `Ahalearning Inc.`'s internal architecture team from live multi-domain inspection on December 19, 2026, solely for review by **External Licensed US Counsel**. Nothing in this document constitutes legal advice or final legal text. Engineering personnel do not draft binding statutory disclosures. All public-facing legal texts are programmatically locked behind **`HARD STOP GATE H1`** (`m1-assembly/gates/h1-counsel-signoff.json`) and cannot be deployed to production without written counsel approval.

---

## 1. 委托主体与专款预算 / Client Profile, Scope & Dedicated Legal Budget

| 项目 / Field | 核实基准信息 / Verified Baseline Details |
|---|---|
| **委托法人 / Legal Entity** | **Ahalearning Inc.** — IRS 501(c)(3) Public Charity (EIN: `92-2493977`, IRS approval April 2023; President: Lin Chen) |
| **关联线下实体 / Associated Physical Center** | **Brighter Bee Academy** — 251 Washington Street, Jersey City, NJ 07302 (est. 2021; ages 3.5 through middle school; complimentary pickup from PS#16; shares faculty with `Ahalearning Inc.`) |
| **核心数字资产 / Live Digital Footprint (6 Assets)** | `ahalearninginc.org` (Main Site), `hisawyer.com/aha-learning-inc` (`location_id[]=47110`, Sawyer Registration SaaS), `/payment` & `/donate` (Zelle / `key.us` RMB / PayPal), `brighterbeeacad.com` & `brighterbeeacad.as.me` (Wix + Acuity), `learningpeers.net` (WordPress + Course Pod), `jjonlineedu.com` (JJonline Chinese + Course Pod) |
| **财务规模基准 / Financial Scale Baseline** | FY2023 Revenue: `$228,977` → FY2024 Revenue: `$593,695` (+159.3%) → 2026 Est.: `~$700,000`; FY2024 Net Surplus: `$39,858` (6.71% margin); FY2024 Year-End Total Assets: `$90,241` (`$0` debt) *(subject to Day-1 reconciliation against official IRS Form 990 PDFs)* |
| **独立外部法务专款 / Segregated Legal Budget** | **$3,500** dedicated line item (market flat-fee benchmark: **$2,500–$4,000**), **paid directly by `Ahalearning Inc.` to External Licensed Counsel** and strictly segregated from the `$11,000` engineering assembly budget |
| **律师执业资质要求 / Required Counsel Expertise** | US-licensed attorney(s) experienced in **New Jersey Data Privacy Act (NJDPA + A5328)**, **FTC Amended COPPA Rule (2026)**, **501(c)(3) Nonprofit Corporate Law**, and **NJ / NY / Federal Youth Labor & Worker Classification Law** |
| **目标签核窗口 / Target Turnaround** | Weeks 1–2 of Milestone 1 — written rulings unlock **`HARD STOP GATE H1`** (`D-LEGAL-001`, `D-LEGAL-002`, `D-LEGAL-003`, and co-sign of `D-ARCH-001`) |

---

## 2. 执行摘要与五项必须裁决事项总览 / Executive Summary of the 5 Mandatory H1 Legal Questions

为确保 `Ahalearning Inc.` 在 Milestone 1 生产上线前彻底消除现网监管红线，请外部持牌律师针对以下 **5 项核心法律问题** 出具书面法律备忘录（Written Legal Memorandum）及定稿合规文本（Final Approved Legal Texts）：

To eliminate live regulatory exposure before `Ahalearning Inc.` promotes its unified Milestone 1 staging build to production, External Licensed Counsel is requested to deliver written rulings and finalized legal slot texts covering **five mandatory questions**:

| # | 决策契约 / Decision ID | 核心法律议题 / Core Legal Issue | 最高法定罚则参考 / Statutory Penalty Context | 受阻工作流 / Downstream Dependencies |
|---|---|---|---|---|
| **Q1** | `D-LEGAL-001` | Brighter Bee Academy 法律实体归属 + FTC 2026 修订版 COPPA 规则（`90 FR 16918`）管辖界定与 `§ 312.8(b)/(c)` 义务 | **$53,088 / 每次违规（按儿童计）** (FTC Act § 5 covered entities) | `W2`, `W3`, `W4`, `W5` |
| **Q2** | `D-LEGAL-001`<br>`D-LEGAL-003`<br>`D-ARCH-001` | NJDPA + A5328 现网 Google Ads 再营销像素暴露、`/privacy-policy` § 5.2.6 广告伙伴披露整改，以及“家长/监护人专属 Sawyer 外链结账”过场提示审定 | **$50,000 / 每条记录**（非营利**不豁免**，零门槛敏感数据禁令，宽限期已过） | `W2`, `W3`, `W5` |
| **Q3** | `D-LEGAL-003` | K–12 课堂 100% 全程录像可验证家长同意（VPC）、书面留存与自动删除 TTL 政策、标准退费政策、及 `/agreements` 肖像授权书定稿 | COPPA / NJDPA / NJ Consumer Fraud & Right of Publicity | `W2`, `W4`, `W5` |
| **Q4** | `D-LEGAL-002` | `learning-peers` 招募 **14 岁以上未成年学生作为 Independent Contractors（独立承包商）** 的 NJ/NY/联邦童工与劳务分类合规裁决（三选一） | NJ ABC Test Misclassification, NJ/NY Child Labor Penalties, Payroll Tax Exposure | `W2`, `W4`, `W5` |
| **Q5** | `D-LEGAL-001` | FERPA 当前非适用性书面确认，以及第 3–4 年与 PS#16 或 NJ/NY 公立学区合作时的 `"School Official"` 触发红线 | FERPA Federal Funding & District Contract Compliance | Governance / Y3–Y4 Roadmap |

---

## 3. 五项强制裁决法律问题详述 / Detailed Legal Questions for `HARD STOP GATE H1`

### Question 1 (`D-LEGAL-001`): Brighter Bee Academy Entity Nexus & FTC Amended COPPA Rule (`90 FR 16918`)

#### 实测事实与背景 / Observed Empirical Facts
- **中文：** `Ahalearning Inc.` 为 IRS 2023 年 4 月核准的 501(c)(3) 非营利公共慈善机构（EIN `92-2493977`）。线下实体中心 **Brighter Bee Academy**（位于新泽西州泽西市 **251 Washington Street, Jersey City, NJ 07302**，成立于 2021 年，服务 3.5 岁至初中生，提供 PS#16 放学免费接送）在品牌、管理层及核心师资（如 Mr. Jake、Dr. Qin、Ms. King）方面与 `Ahalearning Inc.` 深度共享，并计划在 Milestone 1 将全部课程（单科 $692.38–$741.81/学期、联报包最高 $2,224.82、私教小提琴 $1,236.15、日营及延时托管）统一迁入 `Ahalearning Inc.` 已采购的 Sawyer 教务账户。目前尚缺乏经律师核验的法体关系文件，无法确认 Brighter Bee 究竟是 `Ahalearning Inc.` 内部下属 501(c)(3) 项目/注册商号（DBA），还是独立设立的营利性商业实体（如 NJ LLC）。
- **English:** `Ahalearning Inc.` is an IRS-recognized 501(c)(3) public charity (EIN `92-2493977`, approved April 2023). The physical enrichment center **Brighter Bee Academy** (located at **251 Washington Street, Jersey City, NJ 07302**, established 2021, serving ages 3.5 through middle school with complimentary PS#16 pickup) shares leadership and core faculty (Mr. Jake, Dr. Qin, Ms. King) with `Ahalearning Inc.` and is scheduled in Milestone 1 to consolidate its catalog (single classes `$692.38–$741.81/semester`, bundles up to `$2,224.82`, private violin `$1,236.15`, camps, and extended care) onto `Ahalearning Inc.`'s Sawyer account. Corporate registration and inter-entity financial records have not yet been verified by counsel to determine whether Brighter Bee is a wholly internal 501(c)(3) program/DBA or a separate for-profit commercial entity (e.g., an NJ LLC).

#### 适用法规框架 / Statutory Framework
- **FTC Amended COPPA Rule (`90 FR 16918`)**: Published April 22, 2025; mandatory compliance enforcement began **April 22, 2026**. Civil penalties reach **$53,088 per violation** (calculated per child record).
- **Nonprofit Exemption Boundary:** Pure 501(c)(3) nonprofits operating strictly outside FTC Act § 5 jurisdiction are generally exempt from direct FTC COPPA enforcement; **however**, operating or commingling with a commercial/for-profit entity, or carrying on business for the profit of commercial partners/members, can strip exemption and bring child-directed operations squarely inside COPPA.
- **Key Amended COPPA Requirements:**
  - `16 C.F.R. § 312.8(b)`: Mandatory **Written Information Security Program** designating responsible personnel, risk assessment, safeguards, and annual review.
  - Written **Data Retention & Deletion Policy** strictly prohibiting indefinite retention of children's personal information.
  - `16 C.F.R. § 312.8(c)`: Mandatory **written security assurances** from every third-party service provider / vendor receiving children's personal information (Sawyer, Course Pod, payment/edge processors).
  - Separate opt-in Verifiable Parental Consent (VPC) for any non-integral third-party disclosure (e.g., advertising/analytics).

#### 需律师书面裁决的问题 / Specific Rulings Requested (`D-LEGAL-001`)
1. Based on Day-1 corporate filings, lease, and bank records, what is the exact legal nexus between **Brighter Bee Academy** and **`Ahalearning Inc.`** (internal 501(c)(3) program/DBA vs. separate for-profit LLC)? If separate or commingled, what corporate restructuring or inter-entity agreements are required before consolidating Brighter Bee into `Ahalearning Inc.`'s Sawyer account and QuickBooks classes?
2. Does `Ahalearning Inc.` and/or Brighter Bee fall under mandatory **FTC Amended COPPA Rule (`90 FR 16918`)** jurisdiction? Even if `Ahalearning Inc.` qualifies for the nonprofit exemption, should the Board adopt full `16 C.F.R. § 312.8(b)` Written Information Security Program and `§ 312.8(c)` vendor written assurances as binding institutional policy (also supporting NJDPA compliance and future institutional grant due diligence)?
3. Approve the scope of the 5-vendor `16 C.F.R. § 312.8(c)` outreach package (`02-vendor-coppa-312-8c-outreach-pack.md`) and specify any required additions before dispatch.

---

### Question 2 (`D-LEGAL-001`, `D-LEGAL-003`, `D-ARCH-001`): NJDPA + A5328 Live Ad-Tech Exposure, Privacy Policy § 5.2.6 & Parent/Guardian-Only Sawyer Handoff

#### 实测事实与高危现网证据 / Observed Live Exposure Evidence
- **中文（高危 P0 实测）：**
  1. **儿童课程页实时发射广告再营销像素：** 2026 年 12 月 19 日对生产站点 `https://ahalearninginc.org`（`/register`、`/english`、`/math`、`/chinese-storytime`、`/chinese-special-events`）实测发现，页面直接嵌入的 `hisawyer.com/aha-learning-inc`（`location_id[]=47110`）课表 `<iframe>` 在加载时即刻向外发射 **Google Tag Manager (`googletagmanager.com`)** 与 **Google Ads Remarketing 像素 (`AW-664739890`、`AW-832588953`、`google.com/rmkt/collect`、`googleadservices.com`)**，并弹出广告个性化 Cookie 横幅。
  2. **现行隐私政策存在危险明文披露：** 现网 `https://ahalearninginc.org/privacy-policy` 第 **5.2.6** 条明确声称会向 ***"Advertising partners"*** 共享用户数据，第 **3.2.2 / 3.2.5** 条列举收集移动广告标识（IDFA / Android IDs），且全文**零新泽西州 NJDPA 声明**、**零未成年人定向广告退出机制**。
- **English (Active P0 Live Observation):**
  1. **Live Remarketing Pixels Firing on Child-Facing Pages:** Direct browser network inspection on December 19, 2026 confirmed that embedded `hisawyer.com/aha-learning-inc` (`location_id[]=47110`) schedule `<iframe>` widgets on `ahalearninginc.org/register`, `/english`, `/math`, `/chinese-storytime`, and `/chinese-special-events` fire **Google Tag Manager (`googletagmanager.com`)** and **Google Ads Remarketing pixels (`AW-664739890`, `AW-832588953`, `google.com/rmkt/collect`, `googleadservices.com`)**, accompanied by an ad-personalization cookie banner.
  2. **Existing Privacy Policy Admissions:** Live `ahalearninginc.org/privacy-policy` **Section 5.2.6** explicitly discloses sharing personal data with ***"Advertising partners"***, and **Sections 3.2.2 / 3.2.5** enumerate mobile advertising identifiers (IDFA / Android IDs), while containing **zero NJDPA disclosures** and **zero minor targeted-advertising opt-outs**.

#### 适用法规框架 / Statutory Framework
- **New Jersey Data Privacy Act (NJDPA) + Assembly Bill A5328** (enacted June 30, 2026; statutory 30-day cure period **expired July 1, 2026**):
  - **Nonprofits are NOT exempt** under New Jersey law.
  - While general NJDPA controller obligations carry a 100,000 NJ-resident processing threshold, **A5328 establishes a universal, zero-threshold ban on selling or licensing sensitive data** — explicitly encompassing **personal data of a known child under age 13** — with **no consent exception**, carrying immediate civil penalties of **$50,000 per record** (with no cure period remaining).
  - Under broad state privacy definitions, firing third-party cross-context behavioral advertising / remarketing pixels (`AW-664739890`, `AW-832588953`, `google.com/rmkt/collect`) on K–12 program pages combined with a privacy policy admitting disclosure to *"Advertising partners"* creates acute enforcement exposure in New Jersey, where Brighter Bee physically operates.

#### 工程默认兜底架构（`D-ARCH-001` Mode B）/ Engineering Defense-in-Depth Architecture
- Engineering has defaulted staging (`TD-pack-001`) to **`D-ARCH-001 Mode B` (Native Zero-Tracker Static Schedule Cards + Parent/Guardian-Only Sawyer Checkout Handoff)**:
  - **Layer 1 (Vendor Remediation):** Formally demand Sawyer immediately disable GTM and Google Ads remarketing (`AW-664739890`, `AW-832588953`) on `aha-learning-inc` (`location_id[]=47110`).
  - **Layer 2 (Zero-Leakage Edge Isolation — Default):** Remove all raw `hisawyer.com` `<iframe>` embeds from `ahalearninginc.org`, `brighterbeeacad.com`, and `learningpeers.net`. Render native, static, zero-tracker schedule cards directly from `schedules.json`. When an adult clicks **Register**, display a **Parent/Guardian-Only External Registration Handoff** notice confirming adult guardian action before opening Sawyer checkout in a new window. Automated Playwright CI (`Suite A`) enforces **zero** ad-tech/remarketing network requests on every Aha Learning domain.

#### 需律师书面裁决与审定事项 / Specific Rulings & Copy Approvals Requested
1. Assess immediate remediation obligations and documentation requirements for the live Sawyer remarketing pixel exposure and existing `/privacy-policy` § 5.2.6 admission under NJDPA + A5328.
2. Confirm whether **`D-ARCH-001 Mode B`** (eliminating embedded iframes + native zero-tracker schedule cards + adult-only external checkout handoff + written vendor pixel-disablement demand) satisfies counsel's risk-mitigation standard under NJDPA + A5328, or specify any additional technical gate (e.g., neutral age/role confirmation checkbox before redirect).
3. Draft/approve the replacement **Privacy Policy** (`privacy_policy` legal slot) that permanently removes § 5.2.6 *"Advertising partners"* and IDFA/Android ID ad-tracking language and incorporates required NJDPA sensitive-data and children's privacy disclosures.
4. Review, redline, and approve the **Parent/Guardian-Only Sawyer Handoff Interstitial Copy** (`sawyer_parent_handoff_notice` slot). Below is an illustrative engineering placeholder strictly for counsel redline:

> **`[COUNSEL REVIEW DRAFT ONLY — NOT APPROVED LEGAL TEXT]`**  
> **EN:** *"Parent or Legal Guardian Registration Notice: Class enrollment and payment processing are intended exclusively for adults (18+) registering on behalf of a student. Continuing will open our third-party enrollment processor, Sawyer (`hisawyer.com`), in a new browser window. `Ahalearning Inc.` does not run advertising or remarketing trackers on its own websites."*  
> **ZH:** *"家长及法定监护人报名提示：本课程报名与缴费流程仅供年满 18 周岁的成年家长或法定监护人为学生办理。点击继续后，系统将在新窗口中跳转至第三方教务注册平台 Sawyer（`hisawyer.com`）。`Ahalearning Inc.` 自身官网绝不加载任何第三方广告或再营销追踪像素。"*

---

### Question 3 (`D-LEGAL-003`): K–12 100% Live Session Recording VPC Consent, Retention/Deletion TTL, Refund Policy & `/agreements` Photo Release

#### 实测事实与背景 / Observed Empirical Facts
- **中文：**
  1. **`learningpeers.net` 全程录像却缺失有效条款：** `learningpeers.net`（由 `Ahalearning Inc.` 运营，使用 **Course Pod** 开展 1 对 1 K–12 同伴辅导）页面明确宣称**对所有 K–12 直播课堂进行 100% 全程录像**，但站点隐私与退款条款中竟公然残留未填写的英文模板占位括号——例如 `[e.g., a signed consent form...]` 与 `[Insert your refund policy...]`，既无具有约束力的可验证家长同意（VPC）门禁，也无明确录像自动销毁期限（TTL）。
  2. **`/agreements` 肖像授权页永久损坏：** 主站 `https://ahalearninginc.org/agreements`（"Photo Release Agreement"）实测永久卡死在 `"Loading files"`，导致线下 Brighter Bee 活动、公益故事会及线上课程均缺少可用、可留痕的肖像与多媒体授权协议。
- **English:**
  1. **100% K–12 Session Recording Without Valid Consent or Retention Schedule:** `learningpeers.net` (operated by `Ahalearning Inc.` on **Course Pod** for 1-on-1 K–12 near-peer mentoring) explicitly promises **100% live recording of K–12 sessions**, yet its live legal pages display unfilled bracket template placeholders including `[e.g., a signed consent form...]` and `[Insert your refund policy...]`, lacking both an enforceable pre-classroom Verifiable Parental Consent (VPC) gate and a written recording retention/deletion TTL.
  2. **Broken Photo Release Agreement:** Production `https://ahalearninginc.org/agreements` ("Photo Release Agreement") is stuck permanently on `"Loading files"`, leaving `Ahalearning Inc.` and Brighter Bee without a working, auditable photo/media release flow.

#### 需律师定稿的五项法务文本槽位 / Specific Rulings & Finalized Legal Texts Requested (`D-LEGAL-003`)
Please author or approve finalized, jurisdiction-appropriate texts (English authoritative version + review of Chinese informational summary if used) for all counsel-locked slots in `site/legal/counsel-slots.json` and `lp-rescue/`:
1. **Pre-Classroom VPC & 100% Live Recording Consent (`vpc_recording_consent_and_ttl`):** Binding verifiable parental consent disclosure and attestation mechanism (addressing NJ/NY/all-party wiretapping/recording consent considerations for multi-state and cross-border China participants, child safety monitoring purpose, prohibition on student/parent unauthorized redistribution, and opt-out/alternative handling).
2. **Written Recording & Student Data Retention / Automated Deletion Schedule:** Exact statutory-compliant TTL (e.g., automatic purge after **30 / 60 / 90 days** or **30 days post-semester**, with defined legal-hold exception for active safeguarding incidents) — eliminating indefinite retention under Amended COPPA `90 FR 16918` and NJDPA data minimization rules.
3. **Standard Tuition Refund, Withdrawal, Trial & Credit Policy (`refund_policy`):** Clear, unified refund/proration/cancellation rules across Online Math/English/Chinese (Sawyer), Brighter Bee in-person classes/bundles/camps, and Learning Peers 1-on-1 packages (replacing `[Insert your refund policy...]`).
4. **Terms of Service (`terms_of_service`):** Adult-guardian account responsibility, Code of Conduct for K–12 classrooms and Brighter Bee PS#16 pickup/in-person safety, disclaimer of academic score guarantees, and governing law (New Jersey).
5. **Photo & Media Release Agreement (`photo_release_agreement`):** Replacing the broken `/agreements` page with a clear opt-in / revocable parental photo & media release (explicitly confirming participation in educational programs is not conditioned on promotional photo consent).

---

### Question 4 (`D-LEGAL-002`): 14+ Minor Independent Contractor Labor Classification (`Learning Peers`)

#### 实测事实与背景 / Observed Empirical Facts
- **中文：** 生产页面 `https://ahalearninginc.org/learning-peers` 明确面向社会招募 **年满 14 周岁及以上的在校学生（aged 14+）担任“独立承包商（Independent Contractors）”**，为 `Learning Peers` 的两大轨道——**Local Support (North America)** 与 **Global Connection (China)**（含 `Homework Hero` 与 `THE Elite Edge`）提供 1 对 1 课业辅导。
- **English:** Production `https://ahalearninginc.org/learning-peers` explicitly recruits **students aged 14 and older as "independent contractors"** to deliver 1-on-1 tutoring across `Learning Peers`' two tracks — **Local Support (North America)** and **Global Connection (China)** (`Homework Hero` and `THE Elite Edge`).

#### 适用法规风险 / Regulatory & Labor Risk Context
- **Worker Misclassification (NJ Strict "ABC Test"):** New Jersey enforces one of the strictest **ABC tests** in the United States (`N.J.S.A. 43:21-19(i)(6)`). Because tutoring is directly within `Ahalearning Inc.`'s usual course of business (Prong B) and 14–17 year-old students rarely operate independently established tutoring businesses (Prong C) while teaching on `Ahalearning Inc.`'s Course Pod platform under 100% session recording (Prong A), classifying minors aged 14–17 as 1099 independent contractors presents severe misclassification, wage-and-hour, and payroll-tax exposure.
- **Child Labor & Working Papers (NJ / NY / Federal FLSA):** Engaging minors aged 14–17 for compensated work triggers mandatory state employment certificates (**Working Papers** — e.g., NJ MyWorkingPapers digital portal / NY working papers), strict school-day and weekly hour caps (especially for ages 14–15 under FLSA `29 C.F.R. Part 570`), prohibited time-of-day windows (critical when tutoring across China time zones!), and youth-contract voidability issues.

#### 需律师裁决的三选一合规路径 / Specific Ruling Requested Across 3 Compliance Options (`D-LEGAL-002`)
Please issue a written ruling selecting one of the following three compliance architectures (or a hybrid) so engineering (`W4` `wt-lp-rescue` & `W2` `wt-umbrella-web`) configures the recruitment flow and programmatic age-gating switch accordingly:

| 选项 / Option | 合规架构 / Compliance Model | 需律师确认的关键法律边界 / Key Legal Boundaries to Confirm |
|---|---|---|
| **Option A**<br>`OPTION_A_VOLUNTEER_SCHOLARSHIP` | **14–17 岁纯公益志愿服务 + 核验志愿时长 / 合规奖学金**<br>Ages 14–17 strictly as unpaid 501(c)(3) volunteers earning verified community service hours and/or bona fide educational scholarship awards | Confirm FLSA/NJ nonprofit volunteer rules (`29 U.S.C. § 203(e)(4)` / DOL guidance), ensuring any scholarship is decoupled from per-hour wage substitution and parental consent is obtained for minors. |
| **Option B**<br>`OPTION_B_W2_WORKING_PAPERS` | **14–17 岁纳入 W-2 正式雇员 + 州童工工作证**<br>Reclassify paid ages 14–17 tutors as W-2 employees with mandatory NJ/NY Working Papers, strict hour/time-of-day caps, payroll tax withholding, and Workers' Comp | Confirm multi-state payroll registration requirements (NJ/NY/other states where remote teen tutors reside), minimum wage compliance, and time-of-day prohibitions for China-timezone sessions. |
| **Option C**<br>`OPTION_C_CONTRACTOR_18_PLUS` | **硬性提高独立承包商/有偿导师年龄底线至 18+**<br>Raise paid independent contractor floor strictly to **18+** (with Checkr background check and ABC-test-compliant contract review, or 18+ W-2); restrict 14–17 exclusively to unpaid supervised volunteers (or pause 14–17 intake) | Confirm whether even **18+ tutors** pass NJ's ABC test as 1099 independent contractors or should be onboarded as part-time W-2 educators, and advise on any retroactive remediation for currently active 14–17 tutors. |

*(Note: Pending Counsel's signed ruling on `D-LEGAL-002`, staging defaults to **`OPTION_C_CONTRACTOR_18_PLUS`** to ensure zero solicitation of minor independent contractors appears on any staging build.)*

---

### Question 5 (`D-LEGAL-001`): FERPA Current Non-Applicability & Years 3–4 Public-School `"School Official"` Trigger Criteria

#### 实测事实与背景 / Observed Empirical Facts
- **中文：** `Ahalearning Inc.` 目前作为独立社区 501(c)(3) 机构直接面向家长提供课外/线上辅导与实体托管（Brighter Bee 虽毗邻泽西市公立学校 PS#3、PS#5、PS#16 并提供 PS#16 放学接送，但目前由家长直接授权并报名，不直接接受美国教育部联邦教育经费，亦未由公立学区批量移交官方学生档案）。在五年规划第 3–4 年（2029–2030），`Work With AHA` 孵化器及 Brighter Bee 拟评估与 PS#16 或新泽西/纽约公立学区签署正式课后项目采购合作。
- **English:** `Ahalearning Inc.` currently operates as a community 501(c)(3) serving families directly via parent-initiated enrollment. Although Brighter Bee operates near Jersey City public schools (PS#3, PS#5, PS#16) and offers parent-authorized PS#16 pickup, `Ahalearning Inc.` does not receive direct US Department of Education funding and does not ingest official district education records. In Years 3–4 (2029–2030), `Work With AHA` and Brighter Bee may pursue formal after-school contracts with PS#16 or NJ/NY public school districts.

#### 需律师书面裁决的问题 / Specific Rulings Requested
1. Confirm in writing that **FERPA (`20 U.S.C. § 1232g`; `34 C.F.R. Part 99`)** does **not** directly apply to `Ahalearning Inc.`'s current parent-direct operations today (while noting any state-level student privacy statutes such as NJ student-privacy rules if applicable).
2. Provide a concise **Y3–Y4 Public-School Trigger Checklist** identifying the exact conditions that activate FERPA `"School Official"` status (`34 C.F.R. § 99.31(a)(1)(i)(B)` — e.g., receiving district-funded IEP/academic records, direct school-district contracts, or district-provisioned student rosters), plus mandatory contractual addendum and technical logical-isolation requirements before ingesting any public-school student record.

---

## 4. Day-1 机构管理层必交核验资料清单 / Day-1 Document Request Table for Aha Learning Leadership (`H0` → `W1`)

请机构总裁（Lin Chen）及核心协调员于 **Milestone 1 第 1–3 日** 将以下原始文件上传至加密律师审阅库及机构 `1Password Nonprofit` 保险库，以便外部律师快速完成 `H1` 签核：

Aha Learning leadership (President Lin Chen & Operations Coordinator) should furnish the following primary source documents on **Days 1–3** into the secure counsel review vault and `Ahalearning Inc.`'s `1Password Nonprofit` vault:

| 编号 / # | 资料名称 / Requested Document | 责任人 / Owner | 法律与架构核验目的 / Verification Purpose | 截止日 / Due | 归档位置 / Vault |
|---|---|---|---|---|---|
| **DOC-01** | **官方 IRS Form 990 PDF 原件（FY2023、FY2024 及 FY2025 如有）+ IRS 501(c)(3) 免税核准函（EIN `92-2493977`）**<br>*Official FY2023–FY2025 IRS Form 990 PDFs + IRS 501(c)(3) Determination Letter* | President / Treasurer | 逐行核验基准财务数据（FY23 `$228,977` / FY24 `$593,695` / 总资产 `$90,241`），弥补 ProPublica 自动化查询 HTTP 403 限制；核验 Zeffy 与 TechSoup QuickBooks 501(c)(3) 资格 | Day 1 | Counsel Vault & Finance Folder |
| **DOC-02** | **Brighter Bee Academy 工商注册与实体关联文件**<br>*Brighter Bee NJ Certificate of Formation / DBA filings, 251 Washington St Jersey City lease, EIN (if separate), and inter-entity transfer/cost-sharing records* | President | **核心支撑 Q1（`D-LEGAL-001`）：** 确认 Brighter Bee 属纯 501(c)(3) 内部项目还是独立商业实体，精准界定 FTC COPPA 管辖权及 Sawyer 整合边界 | Day 1–2 | Counsel Vault |
| **DOC-03** | **最新对公银行对账单与收款通道核验信息**<br>*Current operating bank statement + official payout bank details for Zeffy, Zelle (`ahalearninginc@gmail.com`), PayPal NCP, and `key.us` (`YBeyzzNmba`)* | President / Treasurer | 确认支付 `$14,500` M1 预算后实时现金底线 `>= $75,741`（严守 `$60,000` 硬红线）；支撑 `D-FIN-001` 与 `HARD STOP GATE H2` | Day 1 | Finance Vault (Restricted) |
| **DOC-04** | **`1Password Nonprofit` 全量域名与 SaaS 超管清册**<br>*Complete Super-Admin Asset Inventory: GoDaddy DNS/Registrar, Cloudflare, GitHub, Sawyer (`location_id[]=47110`), Course Pod, Acuity (`brighterbeeacad.as.me`), Classic Wix (`brighterbeeacad.com`), Wix Headless draft, WordPress (`learningpeers.net`), `jjonlineedu.com`, Zeffy, TechSoup/QB, `key.us`, PayPal* | President / Coordinator | 收归全部数字资产主权至机构名下，排查 Sawyer 后台是否被人为配置过 `AW-664739890`/`AW-832588953`，保障无停机 DNS 切换与无 CTO 运维交接 | Day 1–2 | `1Password Nonprofit` |
| **DOC-05** | **Learning Peers 现有导师协议、14–17 岁薪酬/津贴记录及 Course Pod 录像配置截图**<br>*Existing tutor onboarding agreements, compensation/1099/stipend records for tutors aged 14–17, Course Pod recording retention settings, and signed Sawyer/Course Pod/`key.us` vendor contracts* | Coordinator | **核心支撑 Q3 & Q4（`D-LEGAL-002`, `D-LEGAL-003`）：** 核查未成年导师劳务风险与现行录像实际存储周期，辅助评估历史整改范围 | Day 2–3 | Counsel Vault |
| **DOC-06** | **现行机构保险保单清册**<br>*Active insurance policies: Commercial General Liability, Cyber/Privacy Liability, Sexual Abuse & Molestation / Educator Liability, Workers' Compensation, and D&O* | President | 核验线下 Brighter Bee 接送、线上 K–12 录像及劳务用工的保险覆盖缺口 | Day 3 | Counsel Vault |

---

## 5. `HARD STOP GATE H1` 签核交付物与解锁流程 / Counsel Deliverables & H1 Gate Unlock Protocol

完成上述 5 项法律问题审阅后，请外部持牌律师向 `Ahalearning Inc.` 董事会授权代表交付以下 **3 类书面凭据**，工程流水线方可解锁 `HARD STOP GATE H1` 并放行生产部署：

Upon completing review of Questions 1–5, External Licensed Counsel delivers the following **three written artifacts** to `Ahalearning Inc.`'s authorized Board representative to unlock **`HARD STOP GATE H1`**:

1. **Written Legal Opinion Memorandum** ruling on `D-LEGAL-001` (Brighter Bee entity status, COPPA 2026 & NJDPA A5328 scope, FERPA non-applicability + Y3–Y4 trigger checklist) and `D-LEGAL-002` (selected Option A / B / C for ages 14–17 tutors).
2. **Final Counsel-Approved Legal Texts (`D-LEGAL-003` + `D-ARCH-001`)** in clean Markdown/plain text ready to populate the locked slots in `m1-assembly/site/legal/counsel-slots.json` and `m1-assembly/lp-rescue/`:
   - `privacy_policy` (zero *"Advertising partners"* sharing, zero IDFA/Android ID ad tracking, full NJDPA + COPPA disclosures)
   - `terms_of_service`
   - `vpc_recording_consent_and_ttl` (binding pre-classroom VPC consent + exact numeric retention/deletion TTL)
   - `refund_policy`
   - `photo_release_agreement` (for `/agreements`)
   - `sawyer_parent_handoff_notice` (for `D-ARCH-001` Mode B external checkout modal)
   - `minor_tutor_eligibility_clause` (matching `D-LEGAL-002` ruling)
3. **Review & Dispatch Approval of Vendor Outreach Letters (`02-vendor-coppa-312-8c-outreach-pack.md`)** confirming dispatch to **Sawyer for Business**, **Course Pod**, **`key.us`**, **Zeffy**, and **Cloudflare**, with dispatch timestamps/ticket IDs logged in `m1-assembly/gates/h1-counsel-signoff.json`.

> **Programmatic Enforcement Note:** Until `m1-assembly/gates/h1-counsel-signoff.json` transitions from `"status": "PENDING_COUNSEL_SIGNOFF"` to `"status": "APPROVED_BY_COUNSEL"` with `"blocks_production_deploy": false` and recorded counsel bar credentials + document hashes, `W5`'s release gate verifier (`check-release-gates.mjs`) will **hard-fail and block production deployment** while permitting isolated staging assembly and testing.
