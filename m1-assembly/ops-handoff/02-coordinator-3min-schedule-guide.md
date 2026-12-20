# Coordinator 3-Minute Guide: Updating Schedules & Adding Sawyer Classes
# 运营协调员 3 分钟极简指南：更新课表卡片与新增 Sawyer 班课

**Audience / 适用人员：** Non-Technical Operations Coordinator（无需编程基础，无需专职 CTO）  
**Time Required / 耗时：** ~3 Minutes per update · Auto-deploys to Cloudflare Pages in ~60 seconds  
**Single Source of Truth / 唯一课表数据源：** `aha-learning-5yr/m1-assembly/site/data/schedules.json`

---

## Golden Privacy Rule — NEVER Paste a Sawyer `<iframe>`!（唯一不可逾越的合规铁律）

> **STOP (NJDPA A5328 — $50,000/record penalty):** **NEVER** paste Sawyer's `<iframe src="https://www.hisawyer.com/...">` embed code into any Aha Learning, Brighter Bee, or Learning Peers webpage! Raw Sawyer iframes fire Google Ads remarketing pixels on K–12 pages.  
> **ALWAYS** update `schedules.json` instead — our website automatically builds clean, zero-tracker schedule cards and opens Sawyer safely in a new tab after the adult Parent/Guardian confirmation box (`D-ARCH-001 Mode B`).  
>
> **中文红线：** 绝对**不要**把 Sawyer 后台提供的 `<iframe>` 嵌入代码直接粘贴到网站任何页面！请一律通过修改下方 `schedules.json` 更新课程信息，网站会自动渲染零追踪原生课表卡片并弹出家长专属结账提示。

---

## Step 1 (1 Min): Create or Update the Class in Sawyer（第一步：在 Sawyer 后台配置班课）

1. Sign in to **Sawyer for Business** via **1Password Nonprofit** (`hisawyer.com/aha-learning-inc`).
2. Select the right **Location** & **Widget Tag**:
   - Online Math → tag `math` (`location_id: 47110`)
   - Online English → tag `english`
   - JJonline Chinese → tag `chinese`
   - Free Charity Events / Storytime → tag `events`
   - Brighter Bee Jersey City (`251 Washington St`) → tag `brighter-bee`
3. Verify tuition, seat cap, verified **2027** calendar dates, and confirm **10% Automatic Sibling Discount** is enabled for eligible semester classes/bundles/camps (never require parents to email for manual codes!).
4. Copy the exact Sawyer schedule URL (must start with `https://www.hisawyer.com/aha-learning-inc/schedules?widget_tags=...`).

---

## Step 2 (1 Min): Edit `schedules.json` in GitHub Web Editor（第二步：在 GitHub 网页端修改课表）

1. Open GitHub → navigate to **`aha-learning-5yr/m1-assembly/site/data/schedules.json`** → click the **Pencil (Edit)** icon.
2. **To update remaining seats or tuition** (e.g., AMC 10 drops to `"2 spots left!"`):
   - Press `Cmd+F` / `Ctrl+F` to find the offering `"id"` (e.g., `"math-amc-10"`).
   - Edit ONLY the text inside quotes for `"spots_badge"`, `"price_display"`, or `"term"`.
3. **To add a new class**, copy one existing `{ ... }` block inside `"offerings": [ ... ]`, paste it after a comma `,`, and update these 8 key fields:

```json
{
  "id": "english-summer-workshop-2027",
  "category": "english",
  "tags": ["english", "writing", "online"],
  "qb_class": "02-OnlineMathEng",
  "title": "Summer Creative Writing Intensive (Grades 4–7)",
  "title_zh": "2027 暑期英文创意写作精修营（4–7 年级）",
  "program_line": "Online English",
  "location": "Online · Live Small Group",
  "classroom_platform": "Live Online Classroom",
  "instructor": "Mr. Jake (MFA Iowa / BA Harvard)",
  "grade_level": "Grades 4–7",
  "term": "Summer 2027 (July 2027)",
  "schedule_summary": "10 live sessions · Twice weekly writing critique",
  "sessions_count": 10,
  "class_size_max": 8,
  "price_display": "$660/session",
  "unit_price_display": "$66/class · 10% sibling discount",
  "price_min_usd": 660,
  "price_max_usd": 660,
  "spots_badge": "Enrolling Now",
  "spots_status": "open",
  "sibling_discount_eligible": true,
  "sawyer_widget_tag": "english",
  "sawyer_url": "https://www.hisawyer.com/aha-learning-inc/schedules?widget_tags=english",
  "highlights": [
    "Small-group seminar capped at 8 students",
    "Weekly line-by-line written feedback from Mr. Jake"
  ],
  "description": "Focused summer writing workshop building narrative craft and confident revision."
}
```

> **Quick Field Cheat Sheet / 字段速查：**
> - `"category"` must be one of: `math` | `english` | `chinese` | `brighter-bee` | `events` | `storytime`
> - `"qb_class"` must be one of: `01-BrighterBee` | `02-OnlineMathEng` | `03-JJonline` | `04-LearningPeers` | `05-UnrestrictedDonations`
> - `"spots_status"` controls badge color: `"open"` (forest) | `"limited"` (gold, e.g., `"2 spots left!"`) | `"bundle"` (gold) | `"free"` (green)

---

## Step 3 (1 Min): Open PR, Confirm Green Sentinel & Merge（第三步：提交并等待绿灯自动发布）

1. Scroll down → select **"Create a new branch and start a pull request"** → title it e.g. `Update Spring 2027 AMC 10 seats`.
2. Wait **~60 seconds** for the automated **Aha Learning Compliance & Conversion Sentinel** check to show a **Green Checkmark** (this automatically checks valid JSON syntax, zero typos, zero ad-tech scripts, and valid Sawyer links!).
3. Click **Merge pull request** → **Cloudflare Pages auto-deploys in ~60 seconds!**
4. Refresh `https://ahalearninginc.org/register` (and `/brighter-bee-register` if Jersey City) to verify your updated card displays immediately.

**Stuck on a JSON comma error? / 遇到 JSON 格式报错？**  
GitHub's green Sentinel check will tell you the exact line number. Never merge a red check — email the PR link to your part-time technical advisor or `Info@ahalearninginc.org`.
