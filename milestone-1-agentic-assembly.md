# Milestone 1 执行蓝图：全智能体合规装配（Fully Agentic Compliant Assembly）

**文档属性：** 董事会与架构实施执行蓝图 · 中立首席架构师视角（Neutral Chief Architect / Internal Execution Playbook）  
**编制日期：** 2026 年 12 月 19 日  
**执行周期：** 6 周（Weeks 1–6，零业务中断平滑切换）  
**总预算封顶：** **$14,500**（明确分账：**$11,000** 外部工程装配实施费 + **$3,500** 直接支付美国持牌隐私/非营利执业律师的外部法务专款）  
**资金安全校验：** 仅占 FY2024 总资产（$90,241）的 **16.1%**、单年净盈余（$39,858）的 **36.4%**；全额预留后实时现金底线仍维持 **$75,741**（严守 >= $75,000 首期安全线与 >= $60,000 不可逾越红线）  
**上游总体规划：** [五年企业架构与商业 ROI 战略蓝图（2027–2031）](./5-year-roadmap.md) ｜ [财务验算脚本](./scripts/verify_financial_model.py)

---

## 1. Milestone 1 战略定位：为何采用“全智能体合规装配”范式

传统咨询或外包团队往往将首期工程包装成“从零手写多租户自研系统”，不仅在首年即透支全部资产（$96,980 > $90,241），更会因需求蔓延与缺乏专职 CTO 导致上线即烂尾。本蓝图在 Milestone 1 中落地截然不同的工程范式——**全智能体合规装配（Fully Agentic Compliant Assembly）**：

1. **绝不重造轮子，专注高 ROI 装配与排雷：** 全面复用已采购的 **Sawyer for Business**、**Course Pod**、0% 费率 **Zelle** 及 **Alipay/WeChat Pay RMB (`key.us`)**，叠加非营利零成本/特惠底座（**Cloudflare Pages**、**Zeffy $0 捐赠**、**TechSoup QuickBooks Online Plus $80/年**），在 6 周内一次性清除所有实测高危合规与转化断点。
2. **工期与质量确定性的真实来源（零 AI 夸大宣传）：** 本方案不依赖任何未经证实的“AI 3x–4x 研发提速”假设；6 周确定性交付源自四大工程纪律——**(a) `personal-harness` 规范先行（Spec-First）与多工作树隔离并行**、**(b) 复用成熟垂直 SaaS 将定制代码面压缩 80%+**、**(c) 在不可逆的法务/资金/DNS 节点强制设置人工 `HARD STOP GATE`**、**(d) 由 Playwright 自动化合规哨兵替代低效脆弱的人工抽检**。
3. **一次性清零全部实测 P0/P1 现网缺陷：**
   - 彻底阻断 `ahalearninginc.org` 嵌入 Sawyer iframe 触发的 **Google Ads Remarketing 像素 (`AW-664739890`, `AW-832588953`)**，应对 **NJDPA + A5328**（$50,000/记录零门槛禁令，宽限期已过）。
   - 完成外部律师对 **Brighter Bee 法律实体归属**、**FTC 2026 COPPA 修订案（90 FR 16918）**、**100% 课堂录像同意与留存周期**及 **14 岁以上未成年学生独立承包商** 的书面法律定性。
   - 替换 GoDaddy 8.0（清除 `sitemap.ols.xml` 17 个商品 404、`/markup/ad` 404、LinkedIn `/company/104882397/admin/analytics/followers/` 泄露、破损 `/agreements`、旧收款页邮箱冲突、Wix 草稿 `info@learninginc.org` 拼写错误）。
   - 终结 Brighter Bee `/register` 静态 JPEG 课表断点与冗余 Acuity 订阅，补齐 Sawyer 空置的 `english` 与 `chinese` 标签。
   - 拯救 `learningpeers.net`（移除 `noindex` 与 `"Site Title"`，修复 `href: null` 死按钮，清零全部 `[...]` 未填法律括号）。
   - 上线 **Zeffy $0 费率 `/donate`**、双语 **结构化 `/payment` 收据上传门户** 与 **TechSoup QuickBooks（$80/年）** 分项目基金核算。

---

## 2. `personal-harness` 五工作树全智能体编排 DAG 与决策契约

Milestone 1 由 `personal-harness`（`ph` CLI）作为单一控制平面进行编排：主会话保持精简（Thin-Main Orchestration），所有审计、装配、迁移与 CI 编写工作严格拆分为 **5 个隔离 Git Worktree**，通过带版本号的 **`D-*` 决策契约** 传递上游约束，并在 4 处不可逆高危节点设置 **强制人工 `HARD STOP GATE`**。

### 2.1 五工作树与四道硬停机门禁编排拓扑（Orchestration DAG）

```mermaid
flowchart LR
    H0["START（Day 1）\n核验官方 Form 990 PDF\n收归域名与 SaaS 超管至机构 1Password"] --> W1["Worktree 1: wt-counsel-pack\n汇编实测合规证据包\n（Sawyer 像素 HAR、Privacy §5.2.6、\nLP 括号与录像、14+ 导师、实体清单）"]

    W1 --> G1{{"HARD STOP GATE H1\n外部持牌律师书面签核\n（法律定性、实体归属、隐私/录像/退款文本、\n14+ 未成年导师路径、D-LEGAL-001~003）"}}

    G1 --> W2["Worktree 2: wt-umbrella-web\n装配 Cloudflare Pages 统一品牌主站\n（融合深林绿+暖金视觉、律师核准法务页、\n清零 GoDaddy 404 & /admin/ 泄露）"]
    G1 --> W3["Worktree 3: wt-sawyer-pay\nSawyer NJDPA 像素隔离与全课表上架\n（Math/Eng/ZH + Brighter Bee）\nZeffy $0 捐赠 + 多通道 /payment 收据门户"]
    G1 --> W4["Worktree 4: wt-lp-rescue\n拯救 learningpeers.net SEO 与转化\n（移除 noindex/Site Title/死链、\n部署律师条款与先同意后录像、修 /agreements）"]

    W2 --> G2{{"HARD STOP GATE H2\n机构负责人账号与资金绑定确认\n（Zeffy 501(c)(3) 验证、Sawyer 课价折扣、\nZelle/key.us 二维码核对、TechSoup QB 40 类目）"}}
    W3 --> G2
    W4 --> G2

    G2 --> W5["Worktree 5: wt-compliance-sentinel\n部署 Playwright 自动化合规与转化哨兵 CI\n（零广告像素网络断言、零 noindex/Site Title、\n零 [...] 占位符、核心支付与报名端到端巡检）"]

    W5 --> G3{{"HARD STOP GATE H3\nPlaywright 哨兵 100% 绿灯验收\n+ NJDPA 零广告像素 HAR 网络铁证存档"}}

    G3 --> G4{{"HARD STOP GATE H4\n董事会/执行总裁批准生产 DNS 切换\n（TTL 300s 无停机切换 + 5 分钟回滚就绪）"}}

    G4 --> LIVE["PRODUCTION LIVE（Week 6）\n每周定时自动化合规巡检 Cron\n+ .trellis/ 无 CTO 标准运维手册移交"]
```

### 2.2 五大隔离工作树职责与 `ph subagent` 交付清单

| Worktree 名称 | 执行阶段 | 核心职责与修改边界（零写冲突） | 上游依赖决策 | 标准回执与产物（`ph subagent complete`） |
|---|---|---|---|---|
| **`wt-counsel-pack`** | Week 1 | 抓取全量现网合规证据（Sawyer iframe 触发 `AW-664739890`/`AW-832588953` 的 HAR 网络包、`/privacy-policy` § 5.2.6 截图、`learningpeers.net` 模板括号清单、14+ 导师招募截图），生成结构化律师审阅包与厂商 `§ 312.8(c)` 函件草稿。 | Day-1 Form 990 & 注册文件 | `counsel-brief-package.md`、`sawyer-pixel-evidence.har`、3 份厂商书面问询函 |
| **`wt-umbrella-web`** | Weeks 2–4 | 在 Cloudflare Pages 构建 `ahalearninginc.org` 统一边缘站点（继承 Wix Headless 深林绿 `#143D30` + 暖金 `#C8A252` 品牌语言与 `Work With AHA` 文案）；嵌入律师定稿的隐私/条款/退款/Photo Release（修复 `/agreements`）；配置 301 重定向清零 `sitemap.ols.xml`、`/payment-new`、`/payment-4`；修正 `info@learninginc.org` 与 LinkedIn `/admin/` 泄露；打通 `jjonlineedu.com` 入口。 | `D-LEGAL-001`、`D-LEGAL-003` | Cloudflare Pages Preview URL、301 路由映射表、静态可访问性检查报告 |
| **`wt-sawyer-pay`** | Weeks 2–4 | 实施 Sawyer NJDPA 像素隔离（按 `D-ARCH-001` 执行厂商关闭或零追踪原生静态课表卡片 + 家长结账交接）；配置 Sawyer `english`/`chinese` 标签及 Brighter Bee 全部课程/联报/营地/10% 兄弟姐妹折扣；集成 Zeffy $0 捐赠页；构建中英双语 `/payment` 多通道路由与 30 秒结构化收据上传表单（直通 QuickBooks Class CSV 账本）。 | `D-LEGAL-001`、`D-ARCH-001`、`D-FIN-001` | Sawyer 课表 JSON 清单、Zeffy 嵌入式 `/donate`、`/payment` 账本与 QB CSV 样例 |
| **`wt-lp-rescue`** | Weeks 2–4 | 修复 `learningpeers.net`（清除首页 `noindex, nofollow`、替换 `"Site Title"`、修复全部 `Get Started` `href: null` 死按钮）；部署律师签核的隐私、退款与 **K–12 100% 录像家长同意（VPC）前置门禁**；按 `D-LEGAL-002` 更新 14+ 导师申请年龄与身份条款；清理 Brighter Bee 招聘邮箱 `brighterbeeacademy.com` 错拼与 `2027 Spring Camp` 错归类。 | `D-LEGAL-001`、`D-LEGAL-002`、`D-LEGAL-003` | `learningpeers.net` Staging 验证回执、录像同意留存流图 |
| **`wt-compliance-sentinel`** | Weeks 4–5 | 编写并运行全栈 **Playwright Compliance & Conversion Sentinel**（覆盖第 5 节全部 6 大测试套件），配置 GitHub Actions PR 强制门禁与每周定时生产巡检 Cron，导出 H3 所需的全站点零广告像素网络审计报告。 | `H2` 签核完成 + Preview 环境就绪 | GitHub Actions Workflow、`playwright-sentinel` 测试套件、全绿验收报告 + HAR 证据 |

### 2.3 `D-*` 架构与法务决策契约及级联失效机制

为避免任何下游代码在错误法律或财务假设下盲目推进，`personal-harness` 在 Milestone 1 中注册 6 项权威 `D-*` 决策；一旦任一上游决策修订，依赖它的 Worktree 将被自动标记为 `stale` 并阻断合并：

| 决策 ID | 权威裁决方 | 裁决核心内容 | 受其约束的下游 Worktree |
|---|---|---|---|
| **`D-LEGAL-001`** | 外部持牌律师 | Brighter Bee 法律实体归属 + FTC COPPA 2026 与 NJDPA A5328 精确适用范围 | `wt-umbrella-web`, `wt-sawyer-pay`, `wt-lp-rescue` |
| **`D-LEGAL-002`** | 外部持牌律师 | 14–17 岁 Learning Peers 学生导师合法用工形态（志愿/奖学金 vs. 持证 W-2 vs. 18+ 独立承包商底线） | `wt-lp-rescue`, `wt-umbrella-web` |
| **`D-LEGAL-003`** | 外部持牌律师 | 最终定稿的隐私政策（删除 § 5.2.6 广告共享）、NJDPA 声明、VPC 录像同意书、退款政策与 Photo Release | `wt-umbrella-web`, `wt-lp-rescue`, `wt-compliance-sentinel` |
| **`D-ARCH-001`** | 首席架构师 + 律师 | Sawyer NJDPA 像素隔离最终模式：`Mode A`（获 Sawyer 书面关闭全部第三方广告像素）或 `Mode B`（默认零泄露架构：原生静态课表卡片 + 家长外链结账交接） | `wt-sawyer-pay`, `wt-compliance-sentinel` |
| **`D-FIN-001`** | 执行总裁 / 财务 | 官方银行账户与资金通道核验签字：Zeffy 501(c)(3) 提现账户、Zelle `ahalearninginc@gmail.com`、`key.us` RMB 二维码、TechSoup QuickBooks Online Plus 6 大 Class 编码 | `wt-sawyer-pay`, `wt-compliance-sentinel` |
| **`D-OPS-001`** | 执行总裁 + 运营协调员 | GoDaddy DNS 切换窗口（低峰期）与 Brighter Bee Acuity 并行期退出标准（首期 100% 账实核平） | 生产上线与 M2 衔接 |

### 2.4 四道强制人工硬停机门禁（Mandatory Human `HARD STOP GATE`）

| 门禁编号 | 阻断边界（未签核绝不越界） | 签核责任人 | 必须提交的人工审阅凭据 |
|---|---|---|---|
| **`HARD STOP GATE H1`**<br>*(Week 2 入口)* | 外部律师未签署 `D-LEGAL-001 ~ 003` 前，**严禁**将任何隐私条款、未成年人同意流程或 14+ 导师招募页推入预发布或生产环境。 | 外部持牌律师 + 董事会授权代表 | 律师书面备忘录 + 定稿法务 Markdown 文本 + `§ 312.8(c)` 厂商函件发出回执 |
| **`HARD STOP GATE H2`**<br>*(Week 4 入口)* | 机构负责人未亲手核验银行入账通道前，**严禁**将任何支付/捐赠链接对公众开放。 | 执行总裁（President）+ 财务/协调员 | 1 笔 $1 真实测试交易验证（Zeffy 捐赠收据、Sawyer 报名、Zelle/RMB 收据表单写入账本并成功导入 QuickBooks CSV） |
| **`HARD STOP GATE H3`**<br>*(Week 5 验收)* | Playwright 哨兵未达 **100% 全绿** 或存在哪怕 **1 条** 儿童页广告/再营销网络请求，**严禁**触发 DNS 切换。 | 首席架构师 + 执行总裁 | CI 绿灯链接 + 3 大域名零广告像素 HAR 审计摘要 + 零 `noindex`/死链/法律括号证明 |
| **`HARD STOP GATE H4`**<br>*(Week 6 上线)* | 未确认 DNS TTL=300s、GoDaddy 快照备份与 5 分钟回滚步骤演练通过，**严禁**修改生产 A/CNAME 记录。 | 执行总裁 | 切换窗口签字单 + 1Password Nonprofit 超级管理员权限移交确认 |

### 2.5 六周滚动实施排期表（Weeks 1–6）

| 周次 | 重点工作与里程碑 | 并行激活的工作树与门禁 |
|---|---|---|
| **Week 1** | Day-1 核验官方 Form 990 PDF 与真实银行余额；收归全量域名/SaaS 超管至 1Password Nonprofit；导出 Sawyer 像素 HAR 铁证；向外部持牌律师交付审阅包并向 Sawyer / Course Pod / `key.us` 发出 `§ 312.8(c)` 与去像素书面函。 | `H0` → `wt-counsel-pack` |
| **Week 2** | 外部律师完成审阅并签发 `D-LEGAL-001 ~ 003`；确定 `D-ARCH-001` 像素隔离模式；通过 **`HARD STOP GATE H1`**；三大交付工作树同步并行启动。 | `H1` → `wt-umbrella-web` + `wt-sawyer-pay` + `wt-lp-rescue` |
| **Week 3** | 完成 `ahalearninginc.org` Cloudflare Pages 视觉与页面装配；完成 Brighter Bee 课表/联报/折扣迁入 Sawyer 与 English/Chinese 标签补齐；搭建 Zeffy `/donate` 与双语 `/payment` 收据表单；完成 `learningpeers.net` SEO/死链/同意书修复。 | `wt-umbrella-web` + `wt-sawyer-pay` + `wt-lp-rescue` |
| **Week 4** | 执行 $1 真实闭环支付与 TechSoup QuickBooks CSV 导入验证；通过 **`HARD STOP GATE H2`**；启动 Playwright 哨兵针对全量 Preview 环境执行首轮全栈合规与转化扫描。 | `H2` → `wt-compliance-sentinel` |
| **Week 5** | 清零哨兵暴露的任何残余链接/样式/网络请求缺陷；完成 Brighter Bee Acuity 并行对账演练与 30 分钟协调员实操培训；通过 **`HARD STOP GATE H3`**。 | `wt-compliance-sentinel` → `H3` |
| **Week 6** | T-48h 将 GoDaddy DNS TTL 调降至 300s；低峰窗口通过 **`HARD STOP GATE H4`** 执行零停机切流；切流后 T+1h 复跑 Playwright 生产环境全量验收；开启每周自动化合规 Cron 并归档 `.trellis/` 运维手册。 | `H4` → `PRODUCTION LIVE` |

---

## 3. 外部持牌律师委托简报（External Licensed Counsel Brief）

- **预算单列：** **$3,500**（市场平价固定费用区间 $2,500–$4,000，**直接由 Aha Learning 支付给外部持牌律所**，与工程实施费彻底财务隔离）。
- **资质要求：** 具备美国 **新泽西州隐私法（NJDPA/A5328）**、**FTC 儿童隐私（COPPA 2026）** 及 **501(c)(3) 非营利组织与劳工法** 执业经验的持牌律师。

### 3.1 必须书面裁决的 5 项核心法律问题（H1 放行前置）

1. **Brighter Bee 法律实体归属与 FTC COPPA 2026（`90 FR 16918`）管辖界定：** 审阅 `Ahalearning Inc.`（EIN `92-2493977`）与 Jersey City 线下实体 **Brighter Bee Academy（251 Washington St）** 的注册及财务关联文件，确认 Brighter Bee 属于纯 501(c)(3) 下属项目还是独立商业实体，并据此明确 COPPA 强制适用边界及书面信息安全计划（`16 C.F.R. § 312.8(b)`）要求。
2. **NJDPA + A5328 现网整改与家长结账交接披露：** 评估当前 `ahalearninginc.org` 嵌入 Sawyer iframe 发射 Google Ads 再营销像素（`AW-664739890`/`AW-832588953`）及现行 `/privacy-policy` § 5.2.6 披露 *"Advertising partners"* 的合规处置步骤；审定新版隐私政策（彻底删去广告共享条款，加入 NJDPA 未成年人敏感数据声明）及“原生零追踪课表 → 家长/监护人专属外链结账”过场提示文本。
3. **K–12 课堂 100% 全程录像授权、退款政策与肖像授权定稿：** 起草具有法律约束力的可验证家长同意（VPC）与课堂录像同意条款、书面录像留存/自动删除周期（禁止无限期留存）、标准退费政策及修复 `/agreements` 所需的 Photo Release Agreement，彻底替换 `learningpeers.net` 上所有 `[e.g., a signed consent form...]` 与 `[Insert your refund policy...]` 模板括号。
4. **14 岁以上未成年学生导师“独立承包商”劳务合规评估：** 审阅 `ahalearninginc.org/learning-peers` 招募 14 岁以上在校学生担任 Independent Contractors 的现行文案，依据新泽西州/纽约州与联邦童工及劳务分类法规，出具三选一合规落地建议（(a) 14–17 岁定性为无偿公益志愿服务 + 志愿时长认证/奖学金；(b) 办理州童工工作证纳入 W-2；(c) 将独立承包商年龄底线硬性提高至 18+）。
5. **FERPA 当前非适用确认与未来公立校合作红线：** 书面确认当前业务不触发 FERPA，并给出第 3–4 年与 PS#16 或 NJ/NY 公立学区合作接收学生记录前的 `"School Official"` 法律触发清单。

### 3.2 第三方厂商 `16 C.F.R. § 312.8(c)` 书面安全保证核对清单

M1 第 1 周同步向 **Sawyer for Business**、**Course Pod**、**`key.us`（跨境收款通道）**、**Zeffy** 与 **Cloudflare** 发出书面合规核实函并归档以下 6 项书面答复：
- [ ] **零广告与零画像承诺：** 确认针对 `Ahalearning Inc.` 账号及儿童课程页面不加载、不向第三方广告网络（Google Ads / Meta / TikTok）传输儿童数据。
- [ ] **书面数据安全控制（`§ 312.8(c)`）：** 提供加密传输（TLS 1.2+）、静态加密、访问控制与 SOC 2 / 安全白皮书书面保证。
- [ ] **明确留存与删除 SLA：** 确认课堂录像（Course Pod）与学员报名数据（Sawyer）的精确留存上限及机构要求删除后的响应时限（如 <= 30 天）。
- [ ] **零 AI 模型训练声明：** 书面确认绝不使用学生音频、视频、作业或家长信息训练任何通用大模型。
- [ ] **次级处理商清单（Sub-processors）：** 披露所有处理儿童/家长数据的下游基础设施方及变更通知机制。
- [ ] **数据泄露通知时限：** 明确发生安全事件时通知 `Ahalearning Inc.` 的法定时限（如 <= 72 小时）。

---

## 4. Milestone 1 四大核心技术子系统装配详设

### 4.1 统一品牌边缘主站装配（`wt-umbrella-web` · Cloudflare Pages）

- **托管架构：** 静态优先边缘架构（Astro / Next.js Static Export 部署于 **Cloudflare Pages**，$0–$25/月），彻底淘汰 GoDaddy Website Builder 8.0，消除服务器运维、WordPress 插件漏洞与高额 Wix Headless 平台费。
- **视觉与信息架构整合：** 完整继承并精修既有 Wix Headless 草稿确立的高端视觉体系（深林绿 `#143D30` + 暖金 `#C8A252` + 象牙底 `#F8F6F0`），保留核心品牌口号 `Plan · Learn · Connect · Give back` 与 `Work With AHA` 孵化器叙事；统一全站官方联系邮箱为 `Info@ahalearninginc.org`（彻底根除草稿中的 `info@learninginc.org` 错拼与 `/payment-new` 中的 `info@ahalearning.org` 冲突）。
- **现网技术债清零清单：**
  - 通过 `_redirects` 规则将废弃 GoDaddy Store 的 `sitemap.ols.xml`（17 个 404 商品页）与遗留 `/payment-new`、`/payment-4` 统一 **HTTP 301 重定向**至新 `/programs` 与 `/payment`，彻底消灭全站 `/markup/ad` 404 噪音。
  - 修复页脚 LinkedIn 图标为公开主页 URL（立即清除泄露的 `/company/104882397/admin/analytics/followers/`），更新版权年份为动态 `2027`（消灭 `2023`）。
  - 将卡死在 `"Loading files"` 的 `/agreements`（Photo Release Agreement）重构为原生渲染的清晰双语协议页 + 可下载 PDF / 电子签署确认表单。
  - 在 `/chinese` 与导航栏建立与 **`jjonlineedu.com`（京京中文）** 的清晰品牌与课程衔接，引导家长无缝使用既有 **Course Pod** 端上课。

### 4.2 NJDPA A5328 Sawyer 像素隔离纵深防御（`wt-sawyer-pay`）

实测证明，直接把 `hisawyer.com` 作为 `<iframe>` 嵌入 `ahalearninginc.org` 儿童课程页（`/register`、`/english`、`/math`、`/chinese-storytime`、`/chinese-special-events`）会即时触发 `googletagmanager.com`、`googleadservices.com` 与 `AW-664739890` / `AW-832588953` Google Ads 再营销像素。M1 实施**两层纵深隔离架构**：

1. **第一层（厂商源头关闭 · Week 1）：** 审计 `hisawyer.com/aha-learning-inc`（`location_id[]=47110`）后台跟踪设置，并向 Sawyer 提交书面合规工单，要求对全部 `aha-learning-inc` 公开课表视图永久禁用第三方广告/再营销像素。
2. **第二层（零泄露架构兜底 · 默认实施）：** **无论厂商是否及时关闭**，在所有面向家长与 K–12 学员浏览的课程与公益活动页面，**全面移除直接嵌入的第三方广告 iframe**，替换为渲染于 `ahalearninginc.org` 本身的**零追踪原生静态课表卡片（Native Zero-Tracker Schedule Cards）**：
   - 课表数据由单一轻量 `schedules.json` 驱动（包含课程名、师资、时间、剩余名额提示如 `"2 spots left!"`、学费 `$3,036/sem` 及 Sawyer 精确报名直链），协调员修改 JSON 或后台配置后 60 秒自动重部署，零技术门槛。
   - 家长点击“报名 / Register”时，弹出经外部律师审定的简洁 **家长/监护人专属结账交接提示（Parent/Guardian-Only Registration Handoff）**（声明由成年监护人操作并跳转至受控第三方教务结算商 Sawyer），随后在新窗口安全交接。
   - **架构铁证：** `ahalearninginc.org`、`brighterbeeacad.com` 与 `learningpeers.net` 自身全站实现 **100% 绝对零第三方广告/再营销网络请求**，即使 Sawyer 未来擅自升级其前端脚本，也绝不会污染 Aha Learning 主域合规防线！

### 4.3 Zeffy $0 捐赠 + 利润守护型多通道 `/payment` 路由器与 TechSoup QuickBooks 对账

1. **`/donate` 零费率升级（Zeffy）：** 下线产生 ~2.5% 手续费的旧版 GoDaddy PayPal Webscr 按钮，嵌入经 501(c)(3) 核验的 **Zeffy** 捐赠组件（$0 平台费、$0 卡费、自动开具 IRS 合规抵税收据），并在页面显著保留“非营利捐赠请勿使用微信/支付宝转账”的良好合规声明。
2. **`/payment` 双语（EN/ZH）多通道路由与 30 秒结构化收据门户：**
   - **完整保留 4 大高转化通道：** (1) Sawyer 信用卡/ACH；(2) **0% 费率 Zelle**（`AhaLearning Inc` / `ahalearninginc@gmail.com`）；(3) **Alipay / WeChat Pay 人民币（`https://key.us/s/YBeyzzNmba`）**；(4) PayPal 备用通道。绝不强迫家长切换至 5.7%+ 费率的 Stripe 国际卡！
   - **终结微信截图人工对账黑洞：** 家长在 `/payment` 选定项目与支付方式后，页面清晰呈现核验后的 Zelle / RMB 二维码，并紧邻展示 **30 秒结构化收据提交表单**：
     - 必填字段：`Parent Name`、`Student Name`、`Program（dropdown: Brighter Bee / Online Math-Eng / JJonline / Learning Peers）`、`Term（e.g., 2027 Spring）`、`Amount`、`Currency（USD / RMB）`、`Payment Rail（Zelle / Alipay RMB / WeChat RMB / PayPal）`、`Transaction Reference # 或截图上传`、`Email / WeChat ID`。
   - **自动生成 QuickBooks Class CSV 账本：** 提交后经 Cloudflare Edge Worker 写入受权限保护的 Coordinator Ledger（Google Sheets / Airtable），自动附加标准 **TechSoup QuickBooks Online Plus（$80/年）** 基金分类编码（`01-BrighterBee`、`02-OnlineMathEng`、`03-JJonline`、`04-LearningPeers`、`05-UnrestrictedDonations`、`06-RestrictedGrants`），并自动向家长发送中英双语“收据已收到、核账后确认”回执邮件。协调员每周只需 15 分钟复核并一键 CSV 导入 QuickBooks！

### 4.4 Brighter Bee 迁入 Sawyer、Acuity 并行退订与 Learning Peers 急救

- **Brighter Bee 整合（`wt-sawyer-pay`）：**
  - 在既有 **Sawyer** 账号下新增 `Brighter Bee Academy (251 Washington St, Jersey City)` 实体 Location，完整上架全部高客单价目录：单科班课（$692.38–$741.81/学期）、双科联报包（$1,433.88–$1,483.32）、三科联报包（$2,175.39–$2,224.82）、小提琴私教（$1,236.15）、$30 试听课、日营（$57–$113.60/天 + $12.36/小时延时托管），并在 Sawyer 原生配置 **10% 兄弟姐妹自动折扣规则**（终结手工发邮件索码）。
  - 彻底替换 `brighterbeeacad.com/register` 上不可点击的静态 JPEG 图片为实时课表与报名入口；同步纠正 `2027 Spring Camp` 中误挂的 Dec 2026 营期与 `brighterbeeacademy.com` 招聘错拼邮箱；同时补齐主站 Sawyer 长期空置的 `widget_tags=english` 与 `widget_tags=chinese` 线上课程目录。
  - **零风险并行退订：** 新旧两套入口并行运行 1 个完整报名批次（保留 Acuity 后台只读对账），待首期订单与折扣 100% 账实相符后正式取消 Acuity 订阅（年省 $324）。
- **Learning Peers 急救（`wt-lp-rescue`）：**
  - 立即移除 `learningpeers.net` 首页致命的 `<meta name="robots" content="noindex, nofollow">`，将全局 `<title>` 由 `"Site Title"` 替换为规范的品牌与 SEO 标题，修复全部 `Get Started` 死链按钮（`href: null`）直连有效报名/配对表单。
  - 发布外部律师签核的完整条款，彻底清零页面中所有 `[e.g., a signed consent form...]` 与 `[Insert your refund policy...]` 括号占位符，上线 **先获得家长电子录像同意（VPC）再排入 Course Pod 教室** 的强校验环节。
  - 依据律师 `D-LEGAL-002` 裁决更新 `ahalearninginc.org/learning-peers` 及 `learningpeers.net` 上的导师招募条件与年龄底线。

---

## 5. 自动化 Playwright 合规与转化哨兵完整 CI 规范（`wt-compliance-sentinel`）

为彻底践行“零例行人工 QA（Zero Routine Human QA）”并确保无专职 CTO 环境下**未来五年永不发生合规回退**，Milestone 1 在独立工作树 `wt-compliance-sentinel` 中部署基于 **Playwright + GitHub Actions** 的全自动哨兵套件，作为 **PR 合并硬门禁** 与 **每周生产巡检 Cron** 运行。

### 5.1 六大强制自动化断言套件矩阵

| 套件编号 | 防护目标 | 覆盖域名与核心路径 | 精确失败断言（触发即亮红灯阻断） |
|---|---|---|---|
| **Suite A**<br>*(NJDPA A5328 铁壁)* | 杜绝任何儿童/家长页面向外发射第三方广告、再营销或跨站画像像素 | `ahalearninginc.org`（全站含 `/register`, `/math`, `/english`, `/chinese`, `/chinese-storytime`, `/chinese-special-events`, `/programs`）、`brighterbeeacad.com`、`learningpeers.net` | 拦截全部 `page.on('request')`，若任一 URL 命中黑名单正则即**立即 FAIL**：`googleadservices\.com`、`doubleclick\.net`、`google\.com/rmkt`、`googlesyndication\.com`、`AW-664739890`、`AW-832588953`、`connect\.facebook\.net`、`analytics\.tiktok\.com`、`bat\.bing\.com`、`snap\.licdn\.com`、未白名单授权的 `googletagmanager\.com`。 |
| **Suite B**<br>*(SEO 与品牌卫生)* | 防止 `learningpeers.net` 再次被搜索引擎屏蔽或露出模板默认标题 | 全部公开营销、课程、捐赠、支付与项目子页 | (1) 任一公开页 `<meta name="robots">` 含 `noindex` → FAIL；(2) `document.title` 包含 `"Site Title"` 或为空 → FAIL；(3) 页脚仍残留静态 `"2023"` 版权 → FAIL。 |
| **Suite C**<br>*(零法律占位符与协议可用性)* | 彻底杜绝未填模板括号与卡死的协议页暴露于公众 | 全站渲染后 `document.body.innerText` + `/agreements`, `/privacy-policy`, `/terms`, `learningpeers.net` 法务页 | (1) 正文命中正则 `\[(e\.g\.|Insert|TBD|Your |TODO|Placeholder)` → FAIL；(2) `/privacy-policy` 仍包含 `"Advertising partners"` 向广告商共享条款 → FAIL；(3) `/agreements` 加载 5 秒后仍显示 `"Loading files"` → FAIL。 |
| **Suite D**<br>*(死链、404 与隐私泄露拦截)* | 清除 `href: null` 按钮、废弃网店 404、错拼邮箱与后台路径泄露 | 全站导航、Footer、全部主 CTA（`Get Started`, `Register`, `Donate`, `Payment`）及所有网络子资源 | (1) 主 CTA 存在 `href === null`、`href === ""` 或 `href === "#"` → FAIL；(2) 任意页面主文档或站内资源返回 HTTP >= 400（捕获 `/markup/ad` 等）→ FAIL；(3) 页面出现错拼邮箱 `info@learninginc\.org` / `brighterbeeacademy\.com` 或私密后台链接 `/admin/analytics/` → FAIL。 |
| **Suite E**<br>*(核心转化与收款护城河冒烟)* | 确保报名、$0 捐赠与多通道收据提交始终可用 | `/register`, `/donate`, `/payment`, `brighterbeeacad.com/register` | (1) Brighter Bee `/register` 必须渲染出可交互报名按钮/链接（严禁退化为纯静态 `<img>` 无链接）；(2) `/donate` 成功加载 Zeffy 捐赠组件且无致命 Console Error；(3) `/payment` 正确显示已核验 Zelle（`ahalearninginc@gmail.com`）与 `key.us` RMB 引导，且 30 秒收据表单前端校验正常。 |
| **Suite F**<br>*(持续运营与证据存档)* | 无专职 CTO 环境下自动值守与事后举证 | GitHub Actions（`pull_request` + `schedule: '0 7 * * 0'` 每周日 02:00 ET） | 每次运行自动导出脱敏网络摘要与失败页面截屏/Trace；发现任意 P0 合规失败时，自动通过邮件/Webhook 向执行总裁与兼职技术顾问推送告警（含精确违例 URL 与第三方请求域名）。 |

### 5.2 核心 Playwright 哨兵断言参考契约（供 `wt-compliance-sentinel` 落地）

```typescript
// tests/compliance-sentinel.spec.ts — 核心网络与 DOM 合规断言规范
import { test, expect } from '@playwright/test';

const AD_TECH_BLOCKLIST = [
  /googleadservices\.com/i,
  /doubleclick\.net/i,
  /google\.com\/rmkt/i,
  /googlesyndication\.com/i,
  /AW-664739890/i,
  /AW-832588953/i,
  /connect\.facebook\.net/i,
  /analytics\.tiktok\.com/i,
  /bat\.bing\.com/i,
  /snap\.licdn\.com/i,
  /googletagmanager\.com/i,
];

const LEGAL_PLACEHOLDER_RE = /\[(e\.g\.|Insert|TBD|Your\s|TODO|Placeholder)/i;
const FORBIDDEN_LEAKS_RE = /(info@learninginc\.org|brighterbeeacademy\.com|\/admin\/analytics\/)/i;

const AUDIT_URLS = [
  'https://ahalearninginc.org/',
  'https://ahalearninginc.org/register',
  'https://ahalearninginc.org/math',
  'https://ahalearninginc.org/english',
  'https://ahalearninginc.org/chinese',
  'https://ahalearninginc.org/chinese-storytime',
  'https://ahalearninginc.org/chinese-special-events',
  'https://ahalearninginc.org/donate',
  'https://ahalearninginc.org/payment',
  'https://ahalearninginc.org/agreements',
  'https://ahalearninginc.org/privacy-policy',
  'https://brighterbeeacad.com/register',
  'https://learningpeers.net/',
];

for (const url of AUDIT_URLS) {
  test(`NJDPA A5328 + Hygiene Audit: ${url}`, async ({ page }) => {
    const blockedRequests: string[] = [];
    const serverErrors: string[] = [];

    page.on('request', (req) => {
      const reqUrl = req.url();
      if (AD_TECH_BLOCKLIST.some((re) => re.test(reqUrl))) {
        blockedRequests.push(reqUrl);
      }
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && res.url().startsWith(new URL(url).origin)) {
        serverErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    const resp = await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
    expect(resp?.status(), 'HTTP 200 required').toBeLessThan(400);

    // Suite A: Zero Ad-Tech / Remarketing Requests (NJDPA A5328)
    expect(blockedRequests, 'Unauthorized ad-tech/remarketing network calls detected').toEqual([]);

    // Suite B: SEO & Title Hygiene
    const title = await page.title();
    expect(title.trim().length).toBeGreaterThan(3);
    expect(title).not.toContain('Site Title');
    const robots = await page.locator('meta[name="robots"]').getAttribute('content').catch(() => '');
    expect((robots || '').toLowerCase()).not.toContain('noindex');

    // Suite C & D: Zero Legal Placeholders, Zero Leaks, Zero Stuck Agreements
    const bodyText = await page.locator('body').innerText();
    expect(bodyText, 'Unfilled legal bracket placeholder found').not.toMatch(LEGAL_PLACEHOLDER_RE);
    expect(await page.content(), 'Typo email or admin URL leak found').not.toMatch(FORBIDDEN_LEAKS_RE);
    if (url.endsWith('/agreements')) {
      expect(bodyText).not.toContain('Loading files');
    }
    expect(serverErrors, 'Broken internal subresources (4xx/5xx)').toEqual([]);
  });
}
```

---

## 6. 无停机切换、即时回滚预案与无专职 CTO 运维移交（Cutover & Handoff）

### 6.1 零业务中断 DNS 切流与回滚操作卡（T-48h 至 T+30d）

| 时间节点 | 标准动作 | 验证与应急回滚 |
|---|---|---|
| **T-48 小时** | 登录 GoDaddy DNS，将 `ahalearninginc.org` 的 `A` / `CNAME` 记录 TTL 统一调降至 **300 秒**；完整导出原 DNS Zone 文件备份至机构 1Password 与 `.trellis/` 归档。 | `dig ahalearninginc.org` 确认 TTL=300s 生效；不中断任何既有业务。 |
| **T-0（低峰窗口，美东周日晚 21:00）** | 取得 **`HARD STOP GATE H4`** 书面批准后，将 `ahalearninginc.org` 解析切换至 **Cloudflare Pages**；确认 SSL/TLS 边缘证书与 HSTS 绿锁生效。 | **5 分钟一键回滚：** 若切流后发现任何 P0 页面或支付异常，立即将 DNS 切回原 GoDaddy A 记录（原站保留 30 天只读快照），300 秒内全球恢复原状。 |
| **T+1 小时** | 针对生产域名立即触发 **Playwright Compliance & Conversion Sentinel** 全量 6 大套件验收；完成 1 笔生产环境 $1 Zeffy 捐赠与 1 笔测试收据表单提交。 | 导出生产上线零广告像素 HAR 审计包，永久留档备查（NJDPA 合规尽职证据）。 |
| **T+1 至 T+30 天（并行稳态期）** | Brighter Bee **Acuity 与 Sawyer 并行运行**直至首个报名批次 100% 账实核平；原有 **Course Pod** 直播教室、**Zelle (`ahalearninginc@gmail.com`)** 与 **`key.us` 人民币二维码** 保持全程零变更、零停服。 | 确认 Brighter Bee 首期结账无差错后，正式取消 Acuity（年省 $324）并下线多余 GoDaddy 建站套餐。 |

### 6.2 移交给非技术协调员的 `.trellis/` 极简运维资产清单

Milestone 1 结束交付时，所有代码、密钥与操作手册必须满足**“无需专职 CTO，新入职协调员 30 分钟内即可上手，任意兼职工程师 72 小时内可无缝接管”**：
1. **机构资产主权归位：** 域名、Cloudflare、GitHub、Sawyer、Zeffy、TechSoup QuickBooks、Course Pod 超级管理员账号 100% 录入 `Ahalearning Inc.` 机构 **1Password Nonprofit** 密码库。
2. **三份一页纸协调员图文手册（中英双语，存放在 `.trellis/ops/`）：**
   - 《3 分钟更新课表卡片与新增 Sawyer 班课指南》
   - 《每周 15 分钟 `/payment` 多通道收据核对与 QuickBooks Class CSV 一键导入指南》
   - 《收到 Playwright 哨兵告警邮件后的 3 步应急响应流程》
3. **全套合规审计归档包：** 律师签核意见书（`D-LEGAL-001~003`）、第三方厂商 `16 C.F.R. § 312.8(c)` 书面安全保证函件、以及上线当日全站零广告像素 HAR 证据包，完整沉淀于机构合规档案库，为未来年度审计与大型基金会尽调奠定坚实信用基础。
