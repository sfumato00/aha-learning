# `learningpeers.net` WordPress MU-Plugin 部署、验收与 1 文件极速回滚手册 / Learning Peers Rescue Deployment & Rollback Runbook

**文档属性 / Document Type:** 双语工程部署与应急回滚手册（Bilingual Production Runbook — ZH + EN）  
**适用资产 / Target Asset:** `https://learningpeers.net`（WordPress + Jetpack + Course Pod）及统一主站入口 `https://ahalearninginc.org/learning-peers`  
**核心交付产物 / Core Deliverables:**
- `aha-lp-compliance-rescue.php`（WordPress Must-Use Plugin，直接放入 `wp-content/mu-plugins/`）
- `vpc-recording-consent-schema.json`（K–12 100% 录像家长同意 JSON Schema 与有限留存 TTL 配置）
- `tutor-age-gate-config.json`（`D-LEGAL-002` 未成年导师年龄与合规模式开关）

**关联缺陷与门禁 / Linked Defects & Gates:** `DEF-012`（`noindex` + `"Site Title"`）、`DEF-013`（`Get Started` `href: null` 死按钮）、`DEF-014`（未填法律括号 + 缺少 VPC 录像门禁与有限 TTL）、`DEF-015`（14+ 未成年学生独立承包商合规风险）、`HARD STOP GATE H1`（`gates/h1-counsel-signoff.json`）

---

## 1. 部署前门禁核验与全量备份 / Prerequisites, H1 Gate & Pre-Deploy Backup

### 1.1 严格遵守 `HARD STOP GATE H1`（Strict Legal vs. Engineering Separation）
- **Staging（预发布）允许部署：** 在外部持牌律师签核 `D-LEGAL-002` 与 `D-LEGAL-003` 前，MU-Plugin 允许在 Staging 或紧急止血模式下运行——其**默认安全状态**会自动：
  1. 强制将 18 岁以下导师招募锁定在 **`hold_under_18_pending_counsel_H1`**（严禁向未成年人开放独立承包商招募）；
  2. 强制对 K–12 课堂录像执行有限 **`90` 天自动删除上限**（严禁无限期留存）及 **`<= 30` 天家长删档响应**；
  3. 拦截并遮蔽任何残留未填法律模板括号的旧页面，阻止错误占位符暴露给公众。
- **Production 正式放行红线：** 仅当外部持牌律师签署 `D-LEGAL-001 ~ D-LEGAL-003` 并将 `gates/h1-counsel-signoff.json` 更新为 `status: "APPROVED_BY_COUNSEL"` 且 `blocks_production_deploy: false` 后，方可在 `wp-config.php` 中开启 `AHA_LP_H1_APPROVED` 并按律师裁决切换 `tutor-age-gate-config.json` 模式。

### 1.2 部署前必做备份（Pre-Deploy Snapshot — 2 Minutes）
- [ ] 从 `Ahalearning Inc.` 机构 **1Password Nonprofit** 获取 `learningpeers.net` 的 SFTP/SSH 凭证与 WordPress 管理员账号。
- [ ] 执行数据库与文件系统快照备份（SSH / 托管商面板）：

```bash
# Optional WP-CLI pre-deploy backup (run from WordPress document root)
mkdir -p ~/aha-lp-backups
wp db export ~/aha-lp-backups/learningpeers-pre-rescue-$(date +%Y%m%d-%H%M%S).sql
tar -czf ~/aha-lp-backups/mu-plugins-backup-$(date +%Y%m%d-%H%M%S).tar.gz wp-content/mu-plugins 2>/dev/null || true
```

---

## 2. 3 分钟安装 WordPress MU-Plugin / 3-Minute MU-Plugin Installation

> **为何采用 `wp-content/mu-plugins/`（Must-Use Plugin）？**  
> WordPress 会自动加载 `wp-content/mu-plugins/` 根目录下的 `.php` 文件，无需手动启用、不会在后台插件列表被误点停用，且具备**单文件移除即刻回滚（< 30 秒）**的极简运维特性。同目录放置的 `.json` 配置文件由 PHP 通过 `__DIR__` 读取，WordPress 不会将其当作插件执行。

### Step 2.1 上传 3 个核心文件（Upload Files via SFTP or SCP）
将以下 3 个文件上传至 `learningpeers.net` 的 `wp-content/mu-plugins/` 目录（若该目录尚不存在，先创建 `chmod 755 wp-content/mu-plugins`）：

```bash
# Example SCP upload from local consulting workspace to production/staging host
scp \
  aha-learning-5yr/m1-assembly/lp-rescue/aha-lp-compliance-rescue.php \
  aha-learning-5yr/m1-assembly/lp-rescue/vpc-recording-consent-schema.json \
  aha-learning-5yr/m1-assembly/lp-rescue/tutor-age-gate-config.json \
  <wp-ssh-user>@<learningpeers-host>:<wp-root>/wp-content/mu-plugins/
```

### Step 2.2 权限校验与 PHP 语法预检（Permissions & Syntax Verification）
登录主机执行以下检查，确保零语法错误且 JSON 配置文件无法通过 HTTP 直接被外部探测泄露敏感配置（或仅限内部读取）：

```bash
cd <wp-root>
chmod 0755 wp-content/mu-plugins
chmod 0644 wp-content/mu-plugins/aha-lp-compliance-rescue.php \
           wp-content/mu-plugins/vpc-recording-consent-schema.json \
           wp-content/mu-plugins/tutor-age-gate-config.json

# Verify PHP syntax cleanly before clearing cache
php -l wp-content/mu-plugins/aha-lp-compliance-rescue.php
```

### Step 2.3 同步清理 WordPress 数据库基础配置（Belt-and-Suspenders WP Hygiene）
MU-Plugin 虽已在运行期强制覆写 `noindex` 与 `"Site Title"`，仍建议同步修正 WordPress 数据库持久化选项：

```bash
# Remove legacy "Discourage search engines" flag and literal default title in DB
wp option update blog_public 1
wp option update blogname "Learning Peers | Aha Learning"
wp option update blogdescription "1-on-1 Near-Peer Mentoring Powered by Course Pod"

# Flush WordPress object & page cache (and host/CDN cache in hosting dashboard)
wp cache flush
```

- **图形界面等价操作（WP Admin UI）：**
  1. 进入 *Settings → Reading* → **取消勾选** *"Discourage search engines from indexing this site"* → 保存。
  2. 进入 *Settings → General* → 将 *Site Title* 更新为 **`Learning Peers | Aha Learning`** → 保存。
  3. 进入 *Jetpack → Settings → Traffic* → 关闭 **Jetpack Stats / Site Stats / WordAds**（MU-Plugin 亦会在代码层强制屏蔽，双重保险）。

---

## 3. 短代码装配与 H1 签核后配置 / Shortcode Placement & Post-H1 Activation

### 3.1 嵌入核心合规短代码（Shortcode Placement）
1. **家长先同意后进教室门禁（`/get-started` 或 Course Pod 报到页）：**
   ```text
   [aha_vpc_recording_gate classroom_url="https://ahalearninginc.org/register?program=learning-peers" track="homework_hero_local_na" ttl_days="90"]
   ```
   - 未提交家长电子 VPC 同意前，Course Pod 排课链接保持严格锁定；提交后在后台私有类型 **`VPC Recording Consents` (`aha_vpc_consent`)** 中生成带有限 `retention_ttl_days` 与哈希 IP 的审计记录，并签发 24 小时 `HttpOnly; SameSite=Lax` HMAC 校验 Cookie 解锁教室入口。
2. **导师招募年龄与身份门禁（`/become-a-tutor` 或导师申请页）：**
   ```text
   [aha_tutor_application]
   ```
   - 在 `H1` 未签核前自动保持 **`pending_counsel_18_plus_hold`** 安全暂缓态（仅接受 18+ 成年导师意向，前后端双重拦截未满 18 周岁申请）。

### 3.2 外部持牌律师签署 `HARD STOP GATE H1` 后的解锁步骤（Post-H1 Only）
**仅在律师书面签核 `D-LEGAL-002` 与 `D-LEGAL-003` 且 `gates/h1-counsel-signoff.json` 状态变更为 `APPROVED_BY_COUNSEL` 后执行：**

1. **导入定稿法务文本（`D-LEGAL-003`）：** 将律师审定的 Privacy Policy、Refund Policy 与 VPC Recording Consent 文本粘贴发布到对应页面（MU-Plugin 的 `wp_insert_post_data` 守卫会自动校验确保零未填括号）。
2. **更新录像留存天数（`D-LEGAL-003`）：** 编辑 `wp-content/mu-plugins/vpc-recording-consent-schema.json` 中的 `policy_defaults.retention_ttl_days`（仅允许律师选定的有限天数，如 `30`、`60` 或 `90`，代码层硬上限 `<= 90` 天，绝不允许无限期留存）。
3. **切换 `D-LEGAL-002` 导师模式（如律师选定 Option A / B / C）：**
   - 更新 `wp-content/mu-plugins/tutor-age-gate-config.json` 中的 `active_mode` 为律师书面指定的选项（`volunteer_scholarship`、`w2_working_papers` 或 `contractor_18_plus`）。
   - 在 `wp-config.php`（`/* That's all, stop editing! */` 之前）添加：
     ```php
     define( 'AHA_LP_H1_APPROVED', true );
     define( 'AHA_LP_TUTOR_AGE_MODE', 'contractor_18_plus' ); // Or volunteer_service_hours / w2_working_papers per D-LEGAL-002
     ```
4. 清除全部页面缓存并重新运行第 4 节全套验证。

---

## 4. 部署后自动化与端到端验收清单 / Post-Deploy Verification (Suites A–D)

在终端执行以下只读 HTTP 验收命令，**全部输出 `PASS`** 方可视为通过：

```bash
TARGET="https://learningpeers.net/"

# 1. HTTP 200 status check
HTTP_CODE=$(curl -sS -o /dev/null -w "%{http_code}" "$TARGET")
test "$HTTP_CODE" -eq 200 && echo "PASS: HTTP $HTTP_CODE" || echo "FAIL: HTTP $HTTP_CODE"

# 2. DEF-012: Zero noindex in robots meta & valid SEO title (no literal Site Title)
HTML=$(curl -fsSL "$TARGET")
echo "$HTML" | grep -qi '<meta[^>]*name=["'\'']robots["'\''][^>]*noindex' && echo "FAIL: noindex found" || echo "PASS: indexable robots"
echo "$HTML" | grep -qi '<title>[^<]*Site Title[^<]*</title>' && echo "FAIL: literal Site Title found" || echo "PASS: canonical SEO title"

# 3. DEF-013: Zero dead Get Started CTAs (href="" or href="null")
echo "$HTML" | grep -Eiq 'href=["'\''](\s*|null|undefined|javascript:[^"'\'']*)["'\'']' && echo "FAIL: dead CTA href detected" || echo "PASS: zero dead hrefs"

# 4. Suite A (NJDPA A5328): Zero third-party ad-tech / Jetpack stats tracking scripts
echo "$HTML" | grep -Eiq '(googletagmanager\.com|googleadservices\.com|doubleclick\.net|googlesyndication\.com|connect\.facebook\.net|analytics\.tiktok\.com|stats\.wp\.com|pixel\.wp\.com|hisawyer\.com)' \
  && echo "FAIL: blocked tracker script detected" || echo "PASS: zero ad-tech/tracking scripts"
```

### 人工功能抽检（5 分钟端到端核验）
- [ ] **VPC 录像同意门禁测试：** 隐私窗口访问含 `[aha_vpc_recording_gate]` 的页面，确认初始状态下 **不显示** Course Pod 教室链接；勾选全部 6 项同意并提交后，确认页面显示 `VPC-YYYYMMDD-...` 编号与教室链接，且 WP Admin → *VPC Recording Consents* 中出现对应私有记录（前台不可公开访问）。
- [ ] **未填括号防呆拦截测试：** 在 WP Admin 新建测试页面并尝试发布含未填括号的测试文本，确认系统自动将其退回 `Draft` 并弹出红色合规告警横幅，随后删除该测试草稿。
- [ ] **导师年龄底线拦截测试：** 访问 `[aha_tutor_application]`，输入年龄 `15` 提交，确认前后端双重拒绝并提示 `D-LEGAL-002` 暂缓说明。
- [ ] **W5 Playwright 哨兵全绿验收：** 触发 GitHub Actions Playwright Sentinel，确认 `https://learningpeers.net/` 在 Suite A / B / C / D 全部绿灯。

---

## 5. 1 文件极速回滚预案（< 30 秒）/ Instant 1-File Rollback Procedure

若部署后出现任何主题冲突或 PHP 致命异常，立即通过 SFTP 或 SSH 执行 **1 文件移出回滚**（WordPress 下一毫秒即停止加载该 MU-Plugin）：

```bash
# Instant 1-file rollback (< 30 seconds)
mv <wp-root>/wp-content/mu-plugins/aha-lp-compliance-rescue.php \
   <wp-root>/wp-content/mu-plugins/aha-lp-compliance-rescue.php.disabled

# Clear cache immediately
wp cache flush
```

> **安全回滚注意事项 / Safety Rollback Warning:**  
> 回滚后若原站仍存在未填法律括号或旧版 14+ 独立承包商文案，请在 WP Admin 中立即将对应旧页面临时设为 **Draft（草稿）** 或开启维护提示页，**严禁**在无防护状态下向公众重新暴露违规条款或广告像素；随后排查 PHP error log（`wp-content/debug.log`）修复后再重新启用。

---

## 6. 协调员日常运维与家长删档 SLA（<= 30 天）/ Routine Operations & Deletion SLA

- **处理家长录像/同意撤回与删档请求（`<= 30` 自然日，目标 `<= 14` 天）：**
  1. 协调员在官方邮箱 **`Info@ahalearninginc.org`** 收到家长删档邮件后，当日回复确认受理并核验家长邮箱与 `VPC-YYYYMMDD-...` 编号。
  2. 在 WP Admin → *VPC Recording Consents* 中定位该记录，记录撤回/删档请求时间戳；同步向 **Course Pod** 客服提交书面录像永久销毁工单并保留工单号。
  3. 收到 Course Pod 销毁确认后，将完成时间戳写入审计档案并邮件正式通知家长已完成删除，全程确保不超过 **30 个自然日**（无无限期留存记录）。
