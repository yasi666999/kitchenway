# KITCHENWAY — 静态主站（brand-site）

纯静态 HTML/CSS/JS（无 PHP、无构建步骤），是 KITCHENWAY 独立站的前台：
- 自托管：由 `wpsite/docker` 的 nginx 挂载为 web root（http://localhost:8080/），`/api/*` 反代 Java 后端
- 同时是独立 git 仓库，可推 GitHub Pages：**https://yasi666999.github.io/kitchenway/**

## 页面与目录
```
index.html                首页（主视觉 / 7 大产品线 / 精选机型 / 5 品牌 / 流程 / 目录）
products.html             99 型号检索目录（搜索/分类/品牌/排序/详情弹层，读 assets/data/products*.json）
products/<slug>.html      99 个产品页（规格 + JSON-LD Product + 面包屑）—— 发布接口生成，勿手改
request-a-quote.html      在线询价页（表单 POST /api/rfq，可传附件）
contact.html              联系我们（同询价表单）+ 联系方式
privacy-policy.html       隐私政策
terms-of-sale.html        交易条款
brands.html / quality.html / about.html / resources.html / catalogue.html / faq.html / blog.html / 404.html
blog/<slug>.html          博客文章（tools/blog-publish.mjs 发布）
es/ ar/ ru/ zh/           西语 / 阿语(RTL) / 俄语 / 中文 目录（页面结构同英文，相对链接）
assets/
  css/site.css            全部样式（手写，无框架）
  js/site.js              导航 / 滚动显现 / 询价表单（fetch /api/rfq + 附件上传 + ?product= 预填；API 不可达回退 mailto）
  js/catalog.js           产品检索 + 详情弹层（读 assets/data/products*.json；多语言文案在 TEXTS）
  js/catalogue.js         在线目录阅读器（读 assets/data/catalogues.json）
  data/products.json + products.{zh,es,ar,ru}.json   99 型号数据（生成物，由 tools/build-site.mjs 写出）
  data/catalogues.json    目录清单 + 页图
  img/…                   产品图（WebP）/ 分类图 / 主视觉 / 动画 WebP
  fonts/                  自托管 woff2 字体
sitemap.xml               由发布接口生成（含 5 语言主要页面 + 99 产品页×5 + 博客）
llms.txt / robots.txt / _headers
```

## 本地预览
```powershell
# 推荐：整个栈（nginx + Java API + MySQL）
cd C:\Users\11945\Documents\wpsite\docker; pwsh -File start-stack.ps1
# 浏览器打开 http://localhost:8080/
```
单独静态预览（无 API，表单会回退 mailto）：`python -m http.server 8099`（在 brand-site 目录）。

## 改内容
- 产品数据（名称/规格/图片/多语言）：改后台 http://localhost:8080/admin/ 或 `node tools/import-ovens.mjs`，然后 `node tools/build-site.mjs`（或后台「发布到静态站」）重新生成 `assets/data/products*.json`、`products/*.html`、`sitemap.xml`。
- 博客：`node tools/blog-publish.mjs article.json`（见 `.claude/skills/kw-blog-publish`）。
- 其他页面/样式/JS：直接编辑；页头/页脚在各页重复，改导航需全站（含 4 语言目录）同步。
- 在线目录页读取 `assets/data/catalogues.json`。

## 发布到 GitHub Pages
- 仓库：`yasi666999/kitchenway`（Pages 从 `main` 根目录发布）→ https://yasi666999.github.io/kitchenway/
- 在 `brand-site/` 里 `git add -A && git commit -m "…" && git push origin main`，1–2 分钟后生效。
- 绝对地址（canonical / og:url / JSON-LD / sitemap / llms）当前统一为 `https://yasi666999.github.io/kitchenway`；换自有域名后需全站替换，并同步 `docker/.env` 的 `SITE_ORIGIN`（发布接口用）。

## 上线前要替换的占位信息
| 位置 | 当前值 | 说明 |
|---|---|---|
| 邮箱 | `sales@kitchenway.example` | 真实邮箱（含 `assets/js/catalog.js` 的 `CONTACT_EMAIL`） |
| 电话 | `+86 20 8888 0000` | 真实电话 |
| WhatsApp | `wa.me/8613800000000` | 真实号码（含 `catalog.js` 的 `WHATSAPP`） |
| 地址 | Panyu District, Guangzhou | 真实地址 |
| 站点绝对地址 | `https://yasi666999.github.io/kitchenway` | 正式域名（canonical / JSON-LD / sitemap / llms 全站替换） |
| 产品图 / Logo / 参数 | AI 示意图 / 文字标 / 21 个基础型号为示意值 | 换真实素材与数据 |

## 素材来源
- 产品图：`docker/uploads/2026/12` 的 95 张，转 WebP（宽 1000）；4 个缺图型号保持 `Photo on request`。
- 主视觉 / 分类图：`assets/img`（WebP）。
- 2026 烘道目录：99 页 WebP（宽 1600）。
- 动画展示：`tools/kitchenway_anim.py` + `kitchenway_anim_compose.py`（Blender + Pillow）生成 `assets/img/kitchenway-showcase.webp`。

## SEO / GEO
- 每页：canonical、hreflang（en/es/ar/ru/zh + x-default）、og、twitter:card、theme-color。
- 结构化数据：首页 Organization + WebSite；产品页 Product + BreadcrumbList；FAQ 页 FAQPage；产品列表 ItemList；博客 BlogPosting + BreadcrumbList。
- `sitemap.xml`（550+ URL）、`robots.txt`、`llms.txt`（AI 摘要：事实、全部型号链接、主要页面）。
- `products.html` 底部有「All 99 models — text index」文本内链索引。

## 目录页转化工具（2027-01 优化）
- **应用场景筛选**：`products.html` 工具栏第三行（`#use-chips`）按烘焙 / 酒店宴会 / 餐厅 / 中央厨房 / 零售熟食筛选；数据来自 `products*.json` 的 `use` 字段（发布时由 `SitePublisher.useTags` 按 applications 生成）。首页 Applications 四张卡片直达 `products.html?use=...`。
- **询价单（多型号询价）**：产品卡片 / 快速查看弹层 / 产品页的「加入询价单」写入 `localStorage["kw_rfq_items"]`，右下角浮出询价单按钮；`request-a-quote.html` 顶部显示已选型号（可改数量/移除），提交时作为 `items` 数组发送给 `/api/rfq`，成功后清空。
- **型号对比**：卡片 / 弹层的「对比」写入 `localStorage["kw_compare"]`（最多 4 个），底部出现对比栏，弹窗内并排展示 13 项规格。
- **产品页增强**：`pdp-sticky` 移动端吸底 CTA（索取报价 / 加入询价单 / WhatsApp）；`pdp-overview` 完整产品概述（英文用数据库 HTML，本地化用纯文本分段）；摘要按句/词边界截断不再拦腰断词。
- 交互实现：`assets/js/site.js`（询价单 + 表单）与 `assets/js/catalog.js`（筛选/对比/弹层），样式在 `site.css` 末尾 `Conversion & catalogue tools` 段。

## 框架与 UI 升级（2027-01-01）
- **Mega menu**：顶栏 Products / Brands 悬停展开面板（产品线图片网格 + 应用场景 + 品牌；数据懒加载自 `products*.json`）；`<=1120px` 隐藏，移动菜单内显示产品线 chips。
- **搜索浮层**：头部放大镜按钮或 `/` 键打开，提交跳 `products.html?q=…`，含热门搜索 chip。
- **页脚产品线列**：全站 566 页页脚新增「产品线」列（7 分类 + 全部产品，5 语言）；桌面 5 列。
- **最近浏览**：产品页记录 `kw_recent`，目录页顶部展示横滑卡片。
- **产品页 Q&A**：Overview 下方固定 3 问（MOQ / 交期 / 认证），由规格值生成，5 语言。
- **UI 细节**：粘性头部滚动收缩、卡片/按钮圆角与 hover 动效、focus-visible、RTL 适配、`prefers-reduced-motion`。实现集中在 `assets/js/site.js` 末尾「Framework layer」段与 `site.css` 末尾「UI refresh & framework」段。
