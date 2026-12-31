# 邓禹 DENG YU · 个人作品集（基础版）

一个从零搭建的个人作品集单页，使用 **React 19 + Vite 7**，无 UI 框架与组件库依赖。视觉参考了提供的公路旅行海报：以暖色沙漠公路、大字号标题、衬线中文与橙红点色，建立「把想法，带到更远的地方」的叙事。

站点默认内容已同步为站主保存的个人信息（邓禹 / DENG YU）、肖像与四张项目封面。项目案例文案、数据、经历、事务所名称、邮箱、微信号与社交链接仍为示例或占位内容，可在页面内继续编辑或直接修改源码。

## 启动

在 Windows 下双击 `start.cmd`，或在项目目录执行：

```powershell
npm.cmd install
npm.cmd run dev
```

打开终端显示的地址（默认 `http://127.0.0.1:5173/`）。

如果 PowerShell 提示禁止运行脚本，请使用 `npm.cmd` 而不是 `npm`；也可以直接双击 `start.cmd`。

生产构建与本地预览：

```powershell
npm.cmd run build
npm.cmd run preview
```

## Git 仓库与更新部署

代码仓库：[`Qxy040310/dengyu-portfolio`](https://github.com/Qxy040310/dengyu-portfolio)（`main` 分支）。

### 用 GitHub Desktop 更新

1. 在 GitHub Desktop 左上角确认当前仓库是 `dengyu-portfolio`。
2. 修改文案、项目或图片后，在左侧 **Changes** 中核对改动；`node_modules`、`dist`、`.preview` 等不会进入仓库。
3. 在左下角填写 **Summary**（例如 `content: update project`），点击 **Commit to main**。
4. 点击顶部 **Push origin**，把提交推送到 GitHub。

也可以在项目目录用 Git 命令行完成同样的事：

```powershell
git add -A
git commit -m "content: update project"
git push origin main
```

> 页面里的「编辑信息 / 替换照片 / 编辑项目」只保存在当前浏览器，不会写入源码仓库；想让所有访客看到新内容，请把编辑结果同步到源码默认值并重新构建发布。
>
> 默认内容带有版本号 `CONTENT_REVISION`：每次把本机编辑固化为全站默认内容时递增一次，浏览器中旧版默认下保存的记录就会自动让位于新默认内容，无需访客手动清除站点数据。

### 自动部署到 dengyu.site（EdgeOne Pages）

当前 `dengyu.site` 指向 EdgeOne Pages 的直接上传项目；**仅向 GitHub 推送不会自动更新线上站点**，还需要在 EdgeOne Pages 控制台把项目关联到上面的仓库一次：

1. 登录 EdgeOne Pages → 新建 / 导入 Git 项目 → 授权并选择 `Qxy040310/dengyu-portfolio`，生产分支选 `main`。
2. 构建配置：框架预设 Vite；构建命令 `npm run build`；输出目录 `dist`；Node.js 选择 22（Vite 7 需要 Node 20.19+ 或 22.12+）。
3. 在项目的域名管理里绑定 `dengyu.site`。如果该域名正绑定在旧的直接上传项目上，需要先按控制台提示解绑或迁移，再绑定到新项目。
4. 关联完成后，以后在 GitHub Desktop 里 **Commit → Push origin** 就会触发 EdgeOne Pages 自动构建和发布；无需再手动上传 `dist`。

首次推送后建议在 EdgeOne Pages 的部署记录里确认构建成功，并打开 `https://dengyu.site/` 检查页面、图片与编辑弹窗是否正常。

## 页面结构

| 模块 | 内容 |
| --- | --- |
| 全屏 Hero | 3 张高清暖色公路背景（自动轮换，右上角「切换背景」可手动切换）、视差与滚动淡出、超大中文标题、导航、滚动进度条 |
| 关于 / 个人经历 | 人物肖像、个人介绍、邮箱 / 电话 / 微信 / 所在地、4 项滚动计数数据、经历时间线、工具栈；右上角可「编辑信息」「替换照片」 |
| 精选项目 | 大图项目卡片（奇数行图左文右、偶数行文左图右），悬停图片微缩放，点击卡片或「查看案例」打开案例详情弹窗；右上角可「编辑项目」「上传项目」 |
| 个人优势 | 4 张能力卡片，悬停 / 键盘聚焦时自动展开并显示说明与标签；深色区块收束 |
| 联系方式 | 全屏收尾页：大标题、邮箱、复制邮箱按钮、电话、微信、社交链接、巨型字标、回到顶部 |

## 设计规格

- 版心：最大内容宽度 **1700px**（`--container`），两侧留白随视口缩放；1920px 视口下内容宽度为 1700px。
- 色彩：暖纸色 `#f3ede3`、墨色 `#17120e`、赤陶橙 `#d95d36`，配合深色「余烬」渐变收尾。
- 字体：中文标题 Noto Serif SC，中文正文 Noto Sans SC，英文标题 Instrument Serif，数据与英文小字 Manrope（均本地打包）。
- 断点：`1120px` 以下导航切换为菜单浮层；`1060px` 以下优势卡片与联系 CTA 改为堆叠；`760px` 以下为移动端排版。
- 首屏 Hero 与联系收尾页已适配桌面、平板、手机与手机横屏；高度极小的横屏下联系页会收起次要说明，保证整屏收尾。
- 可访问性：语义化标签、跳转到主内容链接、焦点可见、弹窗焦点圈定与关闭后恢复、弹窗打开时背景 `inert`、`prefers-reduced-motion` 降级。
- 当前无路由与后台；默认案例详情为前端内置数据，弹窗关闭不影响滚动位置。
- 本地编辑：所有自行添加或修改的内容、上传的图片都保存在当前浏览器的 IndexedDB（库名 `yu-portfolio`）中，不上传服务器；刷新或重新打开仍然保留，清除站点数据后回到默认示例内容。

## 修改内容

### 页面内编辑

- **关于模块**：点击右上角「编辑信息」，可修改左上角标识、姓名、英文名、联系方式、个人优势、4 项数据、工作经历、常用工具与能力卡片；点击「替换照片」上传本人的肖像，上传后自动压缩并保存在本机，照片右上角可「恢复默认照片」。
- **作品模块**：点击「编辑项目」打开项目编辑器，可在顶部切换已有项目并修改全部文案、角色、服务、挑战 / 解法 / 成果与成果指标，可更换封面、删除项目（需二次确认）；点击「上传项目」可填写并发布一个新项目，新项目必须填写必填项并上传封面图。
- 编辑器中的修改在未保存前切换项目会先提示确认；关闭弹窗不会写入内容。修改只影响当前浏览器，不会改动源码里的默认数据。

### 默认文案、数据与链接

源码中的默认内容集中在 [`src/data/content.js`](src/data/content.js)：

- `site`：姓名、英文名、职业、邮箱、电话、微信、所在地、档期状态、社交链接。
- `stats`：`value`、`pad`（数字补零位数）、`suffix`（如 `+`）、`unit`、`label`、`en`。
- `experience` / `toolkit` / `strengths` / `principles`：经历、工具、能力卡片与工作方式。
- `projects`：项目标题、英文名、年份、封面图、图片替代文字、简介、标签、挑战 / 解法 / 成果、3 项成果指标、角色与服务。
- `heroBackgrounds`：首屏轮换背景列表，每项包含 `src`、`srcSmall`、`width`、`height`、`alt`、`label`。

### 图片

图片位于 `public/images/`，均为 WebP，已在 `content.js` 中写好宽高以避免布局抖动：

- `hero-desert.webp` / `hero-desert-1440.webp`：Hero 主背景（1600px 及以下视口使用 1440px 轻量版）
- `hero-dusk-road.webp` / `hero-dusk-road-1440.webp`：Hero 轮换背景 · 黄昏公路
- `hero-sun-trail.webp` / `hero-sun-trail-1440.webp`：Hero 轮换背景 · 日照旷野
- `portrait.webp`：人物肖像（站主上传）
- `about-concrete.webp`：关于模块肖像背后的建筑肌理
- `project-qiye.webp`、`project-lumen.webp`、`project-hush.webp`、`project-fold.webp`：四个项目封面（站主上传）

替换图片时保留同名即可；如需不同比例，同时更新 `content.js` 中对应项目的 `width` / `height`。在页面内上传的个人照片与项目封面不写入 `public/images/`，而是保存在浏览器本机的 IndexedDB 中。

### 颜色与字体

- 设计变量在 [`src/styles/global.css`](src/styles/global.css) 顶部 `:root`。
- 页面模块样式在 [`src/styles/sections.css`](src/styles/sections.css)，并按模块以注释分区。

## 当前内容说明

- 姓名、英文名、电话、所在地、个人简介、肖像与项目封面已替换为站主在页面中保存的内容。
- 项目标题与案例文案、成果数据、工作经历、能力卡片仍为示例内容；四张项目封面现为站主上传的个人照片，可按需继续在「编辑项目」中改成自己的真实作品文案与图片。
- 事务所名称、邮箱、微信号、社交链接仍为占位内容，请按需替换为真实信息。

## 浏览器验收

已在本地用 Edge 无头浏览器实际打开并操作（脚本在 `.preview/`，不参与生产构建）：

- **多尺寸布局矩阵**：29 个视口全部通过。覆盖 2560×1080 超宽屏、1600×1000 桌面、768×1024 平板、390×844 / 320×568 手机，以及 844×390 横屏、1366×650 / 1280×600 等矮屏；检查无横向溢出、标题与按钮无遮挡、Hero 与联系页适配、菜单可滚动。
- **真实交互**：18 项全部通过。覆盖导航锚点与滚动高亮、背景手动切换 / 8 秒自动轮换 / 离屏暂停 / `prefers-reduced-motion`、移动菜单焦点圈定与 Esc 关闭、优势卡悬停与键盘操作、案例弹窗焦点与关闭、复制邮箱与联系链接。
- **编辑弹窗**：6 种尺寸（1600×1000、1024×600、768×600、844×390、390×844、320×568）下，关于页与项目页两套编辑器共 12 项全部通过；表单可滚动、底部操作栏始终可见，小屏标签可换行或滚动到末项。
- **功能回归**：关于信息编辑与照片上传、项目上传 / 编辑 / 删除、背景轮换三项端到端检查全部通过，随后生产构建通过。

复跑验收脚本前请先启动 `npm.cmd run dev`（或 `start.cmd`），再在项目目录执行例如 `node .preview/qa-matrix.mjs`、`node .preview/qa-interactions.mjs`、`node .preview/qa-editors.mjs`。

## 目录

```text
src/
  main.jsx                  应用入口
  App.jsx                   页面装配
  data/content.js           默认文案、项目与背景列表
  context/ContentContext.jsx 本地内容读取、保存与更新
  components/               Hero / About / AboutEditor / Work / WorkEditor / ProjectModal / EditorDialog / Expertise / Contact / Header 等
  utils/storage.js          浏览器 IndexedDB / localStorage 持久化
  utils/image.js            本地图片压缩与格式转换
  styles/global.css         设计变量、重置、导航、Hero、跑马灯与通用动效
  styles/sections.css       各内容区块样式与响应式规则
  styles/editor.css         编辑弹窗、表单、项目编辑器与提示条样式
public/images/              已优化的 WebP 图片
.preview/                   本地验收截图与无头浏览器检查脚本（不进入生产构建）
```

后续可以继续根据你提供的截图与参考网站，逐轮微调版式、字体比例、色彩与动效。
