# KITCHENWAY — 静态品牌页（GitHub Pages）

独立站的「门面」：纯静态 HTML/CSS/JS，没有 PHP、没有数据库，可直接托管在
`https://yasi666999.github.io/kitchenway/`。

> 带完整产品目录、在线询盘、附件上传、后台管理的真实站点是另一个项目
> （WordPress + Java API + MySQL，在 `wpsite/` 下），等服务器租好后部署。
> 这个静态站是它的品牌门面与离线目录。

## 目录结构

```
index.html            首页：主视觉 / 7 大产品线 / 精选机型 / 5 个品牌 / 流程 / 目录
products.html         99 个型号的检索目录（搜索、分类、品牌、排序、详情弹层）
products/<slug>.html  99 个可被收录的独立产品页（规格 + JSON-LD Product + 面包屑）
brands.html           5 个合作工厂（HongDao / OUTE / HAODE / JIETESI / AIKAI）
quality.html          质检流程与随货文件
about.html            公司介绍（买断分销商模式）
resources.html        7 本目录：在线翻阅或下载 PDF
catalogue.html        在线目录阅读器（?c=oven-2026 等）
faq.html              外贸客户常问的 8 个问题
contact.html          询价（填写后调用本机邮件客户端）+ 联系方式
404.html              自定义 404
assets/
  css/site.css        全部样式（无框架）
  js/site.js          导航、滚动显现、询价表单
  js/catalog.js       产品检索 + 详情弹层（读取 products.json）
  js/catalogue.js     在线目录（读取 catalogues.json）
  data/products.json  99 个型号（名称、规格、品牌、图片路径）
  data/catalogues.json 目录清单 + 页图
  video/hero.mp4           8 秒氛围背景片（首屏，1920×1080，约 2.6 MB）
  video/hero-showcase.mp4  10 秒产品宣传片（首页 Film 区 + Catalogues 页，1920×1080，约 4.4 MB）
  img/products/       95 张产品图（WebP，约 2 MB）
  img/catalogue-2026/ 99 页烘道目录（WebP）
  img/catalogues/     6 本 PDF 目录的封面 + 4 本可在线阅读的页图
  catalogues/         6 份原始工厂 PDF（共约 76 MB）
```

## 本地预览

```powershell
cd C:\Users\11945\Documents\wpsite\brand-site
python -m http.server 8099
# 浏览器打开 http://127.0.0.1:8099/
```

## 发布到 GitHub Pages

- 仓库：`yasi666999/kitchenway`（Pages 从 `main` 根目录发布）
- 线上地址：**https://yasi666999.github.io/kitchenway/**
- 发布：在 `brand-site/` 里 `git add -A && git commit -m "…" && git push origin main`，等 1–2 分钟
- 本机已配置 credential store（`%LOCALAPPDATA%\gh-cli\git-credentials`），push 不需要交互；令牌不要提交进仓库
- 仓库改名或换域名后，要同步替换 canonical / og:url / JSON-LD / sitemap.xml / llms.txt 里的绝对地址（都在站点根目录文件里）
- 想要纯品牌地址 **https://kitchenway.github.io/**：GitHub 用户名 `kitchenway` 目前未被占用 —— 在 GitHub Settings → Account 把用户名改为 `kitchenway`，再把仓库改名为 `kitchenway.github.io`（或以后绑定自有域名 + CNAME）

`.nojekyll` 已就位；PDF 较大（约 76 MB），首次 push 会稍慢，属正常。

## 上线前要替换的占位信息

| 位置 | 当前值 | 说明 |
|---|---|---|
| 邮箱 | `sales@kitchenway.example` | 真实邮箱 |
| 电话 | `+86 20 8888 0000` | 真实电话 |
| WhatsApp | `wa.me/8613800000000` | 真实号码 |
| 地址 | Panyu District, Guangzhou | 真实地址 |
| 全站地址 | `https://kitchenway.example` | 服务器上线后的真实域名 |
| `sitemap.xml` / `robots.txt` | `https://yasi666999.github.io/kitchenway/` | 换成真实 Pages 地址 |

替换时在 `brand-site/` 下全站搜索 `kitchenway.example`、`8888 0000`、`8613800000000`；
注意 `assets/js/catalog.js` 里的 `CONTACT_EMAIL` 和 `WHATSAPP` 常量也要改。

## 如何更新内容

- 产品目录页（products.html）完全由 `assets/data/products.json` 驱动，换数据即可，不用改页面。
- 其他页面是静态 HTML，直接编辑即可；页头/页脚在各页重复出现，改导航时记得全站同步。
- 目录页（catalogue.html）读取 `assets/data/catalogues.json`。

## 素材来源

- 产品图：`docker/uploads/2026/12` 中 95 张产品图，转 WebP（宽 1000，约 2 MB）。
- 主视觉 / 分类图：主题 `kitchenway` 的 `assets/img`（转 WebP）。
- 2026 烘道目录：`2026年烘道产品图册_图片` 99 页，转 WebP（宽 1600）。
- 其他工厂目录：`PDF图片/` 中的整页图，4 本可在线阅读；6 份原始 PDF 全部可下载。

## SEO / GEO（2026-12-20 增加）

- 每页：canonical、og:url / og:image、twitter:card、theme-color
- 结构化数据：首页 Organization + WebSite（站内搜索）、产品页 Product + BreadcrumbList、FAQ 页 FAQPage、产品列表页 ItemList
- `sitemap.xml` 收录 108 个 URL（含 99 个产品页）；`robots.txt` 指向 sitemap 与 llms.txt
- `llms.txt`：给 AI 搜索引擎的站点事实摘要（产品线、工厂、MOQ/交期/认证、全部型号链接）
- `products.html` 底部有「All 99 models — text index」可展开文本索引，方便爬虫顺着内链抓全部产品页
- 产品卡点击进入产品页，右上角「Quick view」仍打开弹层（弹层支持 ← → 与 Copy link）
