# Notara 官方网站

官网默认使用暖白色（`techo`）。点击导航栏的灯光按钮可切换到黑曜色（`obsidian`），手机端使用月亮和太阳图标。同一域名下的页面、标签页和浏览器后退会沿用选择。浏览器不允许本地存储时，当前页仍可切换。

## 字体与加载

首页和下载页共用常规文楷子集。内页需要强调时再加载 Medium（600），知识图谱另有交互文案子集。构建时把 `unicode-range` 声明写入原有样式，保留完整文楷供未收录的字使用。桌面端字体不变。

首页从同一份 `site.css` 生成内联样式，并内嵌 Notara 字标所需的 Newsreader 字形；内页仍用外部样式和原字库。交互图谱在距视口 640 px 时开始加载，直达 `/#s-files` 时立即加载。验收时分开记录首次内容绘制、页面 load 和滚动后图谱可交互的时间。

日常构建只需 Node。更换字体、更新网页或样课文案后，在门户目录用 Python 和 `fonttools[woff]` 重新生成子集：

```sh
node build.mjs
python3 webfonts/generate.py
node build.mjs
```

切换页面版本时，可以用 `python3 webfonts/generate.py /path/to/previous-public-dist` 兼顾旧版公开页面的用字。将 `webfonts/ranges.json` 与相应的 WOFF2 一起提交。

验收时从空缓存进入首页、切换自定义视图、操作知识图谱，再打开下载页和样课。确认两种字重正常、没有请求完整的 `wenkai.woff2` 或 `wenkai-bold.woff2`，并检查新文案没有错字或换行变化。

## 页面与主题

- `site.css` 提供首页和内页共用的颜色、字体、导航和按钮。`build.mjs` 在样式加载前内联 `appearance.js`，从 `notara.portal.appearance` 恢复选择，避免先显示错误的底色。首页收到 `notara:appearance` 后同步书房、图解和截图。
- `home-v2.html` 包含首页与自定义视图。图文指南用 `/features/`，公开信用 `/letters/`，桌面下载与安装说明用 `/guide/` 和 `/install/`。
- 样课 `/lessons/*` 沿用桌面工作台布局，顶部可切换主题。微课页的站点区域继承外观，嵌入的已发布教学原件保持原样。
- 互动微课（`/code-video/`）可直接在线体验，也可从上手指南的「下载已公开的学习集包」下载导入。总目录与分科目录在 `/feeds/`。

## 本地构建与无头验收

在 `Notara-Desktop` 仓库内：

```sh
node apps/portal/build.mjs
NOTARA_UI_HEADLESS=1 NOTARA_DISABLE_EXTERNAL_GUI_OPEN=1 NOTARA_DISABLE_KEYCHAIN=1 NOTARA_DISABLE_OS_KEYCHAIN=1 node --test scripts/portal-open-feeds.test.mjs
```

构建会原样复制 `released/` 中已发布的公开目录、课程包及互动演示，原有 URL 不变。`feeds-src/` 保留为学习资料存档，构建不读取其中的文件，也不接受课程包或源目录作为输入。

`/library/` 和 `/resources/` 是已撤下页面的兼容地址，仅即时返回首页；查询参数和片段不参与跳转。这两个地址不进入站点地图。

## 独立静态站仓与阿里云 ESA Pages 自动发布

在 `Notara-Desktop` 根目录运行：

```sh
node apps/portal/sync-standalone.mjs
```

独立仓（`TongZi2003/Notara-Portal`）自带 `esa.jsonc`（根目录保持 `/`），阿里云 ESA Pages 自动执行 `npm ci --no-audit --no-fund && npm run build` 并发布 `./dist`（含 `404.html`、`/install/` 兼容路由、`robots.txt` 与 `sitemap.xml`）。同步命令只准备本地静态站文件。
