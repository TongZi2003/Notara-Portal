# Notara 官方网站

官网默认使用暖白色（`techo`）。点击导航栏的灯光按钮可切换到黑曜色（`obsidian`），手机端使用月亮和太阳图标。同一域名下的页面、标签页和浏览器后退会沿用选择。浏览器不允许本地存储时，当前页仍可切换。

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
