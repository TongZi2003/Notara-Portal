import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  esc,
  icons,
  renderClothBookshelf,
  renderHubOverviewShell,
  renderOpenLetters,
  renderPedagogyShowcase,
  renderTeachingComparison,
  renderWorkbenchActs,
  renderWorkspaceShell,
} from './app-replica.mjs';
import {
  extraLessonScenes,
  learningSets,
  lessons,
  pathFor,
  showcaseScenes,
} from './library.mjs';
import { mark, showcaseFigure } from './plates.mjs';
import { notaraFaviconHref } from './brand-mark.mjs';
import { copyReleasedCourses } from './open-feeds.mjs';
import { generateParchmentPngBuffer } from './texture.mjs';

if (process.argv.length > 2) throw new Error('门户构建不接收命令行参数。');

const require = createRequire(import.meta.url);
const rootDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(rootDir, '..', '..');
const vendorAssetsDir = join(rootDir, 'vendor-assets');
const isStandalone = existsSync(vendorAssetsDir);
const distDir = join(rootDir, 'dist');

const WIN_INSTALLER_SIZE_LABEL = '约 462 MB';
const WIN_INSTALLER_URL =
  'https://github.com/TongZi2003/Notara-Desktop-Releases/releases/download/v0.1.0-preview.20/Notara-PersonalAgent-0.1.0-preview.20-x64-Setup.exe';
const DESKTOP_RELEASE_PAGE_URL =
  'https://github.com/TongZi2003/Notara-Desktop-Releases/releases/tag/v0.1.0-preview.20';
const DESKTOP_ISSUES_URL = 'https://github.com/TongZi2003/Notara-Desktop-Releases/issues';
const MAC_INSTALLER_SIZE_LABEL = '约 383 MB';
const MAC_INSTALLER_URL =
  'https://github.com/TongZi2003/Notara-Desktop-Releases/releases/download/v0.1.0-preview.20/Notara-PersonalAgent-0.1.0-preview.20-arm64.dmg';

// The same pre-paint script, identity and controls serve both the landing page
// and the static guides. The interactive home tabs keep their local handlers.
const appearance = await readFile(join(rootDir, 'appearance.js'), 'utf8');
const siteHead = `<meta name="theme-color" content="#f7f4ee">
  <link rel="preload" href="/assets/fonts/wenkai-home.woff2" as="font" type="font/woff2" crossorigin fetchpriority="high">
  <script>${appearance}</script>`;
const lamp = `<button type="button" class="lamp-btn" id="themeBtn">
  <span class="lamp-dot"></span>
  <svg class="lamp-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path class="lamp-day" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
    <g class="lamp-night"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
  </svg>
  <span id="themeText"><span class="lamp-day">关灯看星图</span><span class="lamp-night">开灯回白天</span></span>
</button>`;

function masthead({ home = false, guide = false, links = '' } = {}) {
  const tabs = home
    ? `<button type="button" class="page-tab active" data-page="home" id="tabHome">首页</button>
       <button type="button" class="page-tab" data-page="customize" id="tabCustomize"><span class="page-tab-dot"></span>自定义</button>`
    : `<a class="page-tab" href="/">首页</a>
       <a class="page-tab" href="/#customize"><span class="page-tab-dot"></span>自定义</a>`;
  const sections = home
    ? `<a href="#s-files" data-home-anchor="#s-files">知识图谱</a>
       <a href="#s-flow" data-home-anchor="#s-flow">智能体框架</a>
       <a href="#s-class" data-home-anchor="#s-class">学习模式</a>
       <a href="#s-review" data-home-anchor="#s-review">长期记忆</a>`
    : links;
  return `<header class="masthead">
    <div class="wrap masthead-inner">
      <a class="brand" href="${home ? '#top' : '/'}" id="brandHomeLink" aria-label="Notara 首页">${mark}<span>Notara</span></a>
      <nav class="nav" aria-label="主导航">
        <div class="page-switch">${tabs}</div>
        <div class="nav-anchors" id="homeAnchors">${sections}</div>
      </nav>
      <div class="nav-right">
        ${lamp}
        <a class="btn-primary btn-sm" href="${home || guide ? '#download' : '/guide/#download'}"
          ${home ? 'data-home-anchor="#download"' : ''}>下载<span class="desktop-label">桌面端</span></a>
      </div>
    </div>
  </header>`;
}

function pageShell({ title, description, currentPath, body, appPage = false }) {
  const guide = currentPath === '/guide/' || currentPath === '/install/';
  const links = [['/features/', '功能说明'], ['/code-video/', '代码微课'], ['/letters/', '公开信']]
    .map(([path, label]) => `<a href="${path}"${path === currentPath ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('');
  const headerHtml = appPage ? '' : masthead({ guide, links });

  const footerHtml = appPage
    ? ''
    : `<footer>
        <div class="wrap footer-inner">
          <span>Notara · 致所有自学者的教育智能体框架 · 以“人”为镜，可以明得失。</span>
          <div class="footer-links">
            <a href="/#s-files">知识图谱</a>
            <a href="/#s-flow">智能体框架</a>
            <a href="/#s-class">学习模式</a>
            <a href="/#s-review">长期记忆</a>
          </div>
          <div class="footer-links">
            <a href="/features/">功能与使用说明</a>
            <a href="/code-video/">代码视频微课</a>
            <a href="/feeds/open-labs/catalog.json">公开课程包目录</a>
            <a href="/letters/">三封公开信</a>
            <a href="/guide/">下载与接模型说明</a>
          </div>
        </div>
      </footer>`;

  return `<!doctype html>
<html lang="zh-CN" data-appearance="techo">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  ${siteHead}
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <link rel="icon" href="${notaraFaviconHref}">
  <link rel="stylesheet" href="/vendor/katex/katex.min.css">
  <link rel="stylesheet" href="/pa-themes.css">
  <link rel="stylesheet" href="/site.css">
  <link rel="stylesheet" href="/portal.css">
</head>
<body>
  <a class="skip-link" href="#main">跳至正文</a>
  ${headerHtml}
  <main id="main">
    ${body}
  </main>
  ${footerHtml}
  <script src="/study.mjs" defer></script>
</body>
</html>`;
}

function renderPostscriptNote() {
  return `<div class="postscript-inner">
    <p class="section-rubric">跋 · 开发手记</p>
    <h2 class="manifesto-title">走过不少造轮子的弯路，<span class="nowrap">才落定今天这张安稳的书桌。</span></h2>
    <hr class="manifesto-rule">
    <div class="manifesto-prose postscript-prose">
      <p>
        如果现在打开我电脑的桌面，角落里还堆着好几代半途折戟的“前身”。说来惭愧，这一路走得慢，倒不全是因为问题有多深奥，更多是犯了技术人常见的毛病——<strong>每逢撞见一项之前没接触过的新技术或新架构，就忍不住手痒着迷，一头扎进去想自己从零造一套轮子。</strong>
      </p>
      <p>
        于是我给命令行工具硬改过学习模块，也手搓过繁复的专用工具层、状态机与宿主补丁，前前后后折腾掉大量时间。直到把它们真正放进每天高频使用的学习场景里，才不得不咽下苦果：那些凭一时兴起重复造出来的轮子，在复杂的边界情况与生产级稳定性要求面前根本不堪一击。
      </p>
      <p>
        咬牙把这些跑不稳的自造轮子亲手删掉，老老实实退回成熟可靠的运行内核与最朴素的 Markdown、Canvas 文件之后，一切反而一下子顺畅起来。交够这笔学费我才真正明白：<strong>做一件陪人长年读书的器物，最忌讳拿用户的书桌去满足开发者自己的猎奇心</strong>——底座越老实、越稳当，坐在这里看书推演的人才能越安心。
      </p>
      <p>
        这间书房依然年轻，有些功能还在试验与打磨，但它终于褪去了那些脆弱的花架子，长成了我自己每天深夜最放心推门坐进去的样子。如果你也正在自学的路上摸索，欢迎进来坐坐。
      </p>
    </div>
  </div>`;
}

function renderHomeStage() {
  const allTabs = [
    ...showcaseScenes.map((s) => ({ id: s.id, label: s.tabLabel })),
    { id: 'hub-shelf', label: '私人书房 · 跨学科布面书架' },
  ];

  const tabsHtml = allTabs
    .map(
      (t, idx) => `<button
        type="button"
        class="scene-tab"
        role="tab"
        id="tab-${esc(t.id)}"
        aria-controls="panel-${esc(t.id)}"
        aria-selected="${idx === 0 ? 'true' : 'false'}"
        tabindex="${idx === 0 ? '0' : '-1'}"
        data-scene-target="${esc(t.id)}"
      >${esc(t.label)}</button>`
    )
    .join('');

  const scenePanelsHtml = showcaseScenes
    .map(
      (scene, idx) => `<div
        class="scene-panel"
        role="tabpanel"
        id="panel-${esc(scene.id)}"
        aria-labelledby="tab-${esc(scene.id)}"
        data-scene-panel="${esc(scene.id)}"
        ${idx === 0 ? '' : 'hidden'}
      >
        ${renderWorkspaceShell({ scene, embedMode: true, primaryHeadingTag: 'h2' })}
      </div>`
    )
    .join('');

  const hubPanelHtml = `<div
    class="scene-panel"
    role="tabpanel"
    id="panel-hub-shelf"
    aria-labelledby="tab-hub-shelf"
    data-scene-panel="hub-shelf"
    hidden
  >
    ${renderHubOverviewShell({ learningSets, embedMode: true, primaryHeadingTag: 'h2' })}
  </div>`;

  return `<div data-study-window>
    <div class="stage-switcher-bar">
      <div class="scene-tabs" role="tablist" aria-label="切换真实桌面书房场景">
        ${tabsHtml}
      </div>
      <span class="stage-switcher-hint">1:1 还原桌面端手帐界面 · 可直接点开右侧「先看思路提示」「去讨论」，或切换导读与白板试玩</span>
    </div>
    <div class="pa-app-window pa-app-window--embed">
      ${scenePanelsHtml}
      ${hubPanelHtml}
    </div>
  </div>`;
}

function renderHome() {
  const body = `
    <section class="hero">
      <div class="wrap">
        <h1>一间记得你每一步思考的<span class="nowrap">自习书房。</span></h1>
        <p class="hero-lead">
          <span class="nowrap">在这张书桌上摊开讲义和白板，</span><span class="nowrap">与知悉你来时路的导师、同学发问交手，</span><br class="desktop-br">
          <span class="nowrap">在不经意间对知识产生真正的洞察。</span>
        </p>
        <div class="hero-actions">
          <a class="btn-primary" href="/guide/#download">下载桌面书房</a>
        </div>
      </div>
    </section>

    <section class="stage-section" aria-label="Notara 真实桌面书房界面演示">
      <div class="wrap-wide">
        ${renderHomeStage()}
      </div>
    </section>

    <section class="chapter" id="workbench">
      <div class="wrap">
        <div class="chapter-head chapter-head--wide">
          <p class="section-rubric">第一层 · Notara 是什么</p>
          <h2>一个真正懂你的「个人学习助手」，<span class="nowrap">替你包揽学习外围的一切杂活。</span></h2>
          <p>
            现在很多人都在用普通 AI 查题，但用久了就会发现：每次都要重新跟它解释自己的情况，自己还得手动管十几个聊天窗口、复制整理笔记，实质上是“人在伺候工具”。
          </p>
          <p>
            Notara 的核心，就是直接给你配了一个常驻书房的<strong>「个人学习助手」</strong>。它告别了聊完就忘的临时对话框，把所有整理和操作的杂活接管过去，只把真正需要动脑的思考留给你自己。围绕这个助手，系统通过三个部分帮你完成日常学习：
          </p>
        </div>

        <nav class="wf-overview-rail wf-overview-rail--3col" aria-label="个人学习助手三大核心组成">
          <a class="wf-overview-step" href="#wf-agents">
            <span class="wf-overview-idx">01 · 核心大脑</span>
            <strong>个人学习助手</strong>
            <small>记住底细、包揽备课归档、调度专属课堂与复习</small>
          </a>
          <a class="wf-overview-step" href="#wf-canvas">
            <span class="wf-overview-idx">02 · 专属课堂</span>
            <strong>助手安排的「互动课堂」</strong>
            <small>分步搭台阶、AI 看得懂操作的微课与同屏白板</small>
          </a>
          <a class="wf-overview-step" href="#wf-graph">
            <span class="wf-overview-idx">03 · 自动沉淀</span>
            <strong>助手打理的「智能笔记本」</strong>
            <small>免手抄合并资料、看清点亮轨迹、自动算好复习课</small>
          </a>
        </nav>

        ${renderWorkbenchActs()}
      </div>
    </section>

    <section class="chapter" id="pedagogy-problems">
      <div class="wrap">
        <div class="chapter-head chapter-head--wide">
          <p class="section-rubric">第二层 · 解决日常自习痛点</p>
          <h2>有了这个「个人学习助手」，<span class="nowrap">能解决平时哪些具体问题？</span></h2>
          <p>
            对照平时自己看书刷题或直接用普通 AI 查题时最容易碰到的六个麻烦，看看日常自习会发生什么改变：
          </p>
        </div>

        ${renderTeachingComparison({ id: 'pedagogy-compare' })}
      </div>
    </section>

    <section class="chapter" id="sets">
      <div class="wrap">
        <div class="chapter-head chapter-head--wide">
          <p class="section-rubric">源 · 随包起步样卷</p>
          <h2>从一节样课开始，<span class="nowrap">也可以带上自己的讲义和错题。</span></h2>
        </div>

        <div class="starter-shelf-block">
          <div class="starter-shelf-intro">
            <h3>随包内置开箱样卷 · 网页端免登录即点即试</h3>
            <span>以下为客户端默认附赠的起步样本，点击任意书封可直接推门进入对应科目的全屏实景课堂</span>
          </div>

          <div class="shelf-tier shelf-4col">
            <div class="shelf-tier-head">
              <h4>上层 · 高中核心专题样卷</h4>
              <span>点击书封在线试学</span>
            </div>
            ${renderClothBookshelf(learningSets.filter((s) => s.stage === '高中'))}
          </div>

          <div class="shelf-tier shelf-5col">
            <div class="shelf-tier-head">
              <h4>下层 · 大学基础硬课样卷</h4>
              <span>点击书封在线试学</span>
            </div>
            ${renderClothBookshelf(learningSets.filter((s) => s.stage === '大学'))}
          </div>
        </div>

        <div class="byo-material-card">
          <div>
            <h3>正在学的专业课暂时没有现成课程包？直接把讲义拖进来整理即可。</h3>
            <p>
              无论是学校印发的 PDF 讲义、期末复习课件、课堂板书照片，还是做了一半卡住的试卷草稿，拖入桌面书房后都能拆解为知识卡片并归入本地图谱，方便随时围绕具体页面展开讨论。
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter" id="pedagogy">
      <div class="wrap">
        <div class="chapter-head chapter-head--wide">
          <p class="section-rubric">法 · 三段式混合教法</p>
          <h2>取百家教法之长，<span class="nowrap">不拘泥于单一教条。</span></h2>
          <p>
            世上没有哪一种教法能包打天下。面对全然陌生的新概念，痛快直接地把来龙去脉讲透，比硬搞“启发”高效得多；面对踮起脚刚好能够到的卡点，才最适合用苏格拉底法搭一级梯子；等到觉得真掌握了，再请出费曼学习法做一次盲测检验，让每种经典教法都用在它最该发力的火候上。
          </p>
        </div>

        ${renderPedagogyShowcase()}
      </div>
    </section>

    <section class="chapter" id="contract">
      <div class="wrap">
        <div class="chapter-head">
          <p class="section-rubric">契 · 数据归属与使用边界</p>
          <h2>笔记存为本地开放文档，模型按需自选，日常使用安静不打扰。</h2>
        </div>
        <div class="pledge-grid">
          <div class="pledge-col">
            <h3>所有笔记均保存为本地开放格式</h3>
            <p>你在书房里写下的所有理解、批注与白板，全部直接存为电脑文件夹里的标准 <code>.md</code> 与 <code>.canvas</code> 开放文档，不绑定私有云端或专有格式。即使日后卸载软件，用 Obsidian 或普通文本编辑器依然可以完整打开。</p>
          </div>
          <div class="pledge-col">
            <h3>免注册直接使用，支持多模型分工配置</h3>
            <p>当前公开测试版免注册即可使用，在电脑本地填入你自己的 DeepSeek、Claude、OpenAI、Gemini 等 API 密钥或已有模型订阅即可本机直连。主讲老师可绑定主力推理模型，后台负责拆分 PDF 与批量建卡的工作员则可单独指定更平价的模型。</p>
          </div>
          <div class="pledge-col">
            <h3>不设打卡清零惩罚，不静默上传私人资料</h3>
            <p>软件内不设社交排行榜，也没有连续打卡中断清零或红点催促；住校或考试中断几天后再打开，个人学习助手只会安静地帮你接上上次停下的位置。你的私人草稿与课堂对话默认只留在本地电脑中。</p>
          </div>
        </div>
      </div>
    </section>

    <section class="manifesto" id="manifesto">
      <div class="wrap">
        <div class="manifesto-inner">
          <p class="section-rubric">序 · 心智之镜</p>
          <h2 class="manifesto-title">以“人”为镜，<span class="nowrap">可以明得失。</span></h2>
          <p class="manifesto-epigraph">
            《师说》叹解惑之难，伯牙惜知音之稀。<br class="desktop-br">
            当人类千年的文字与推演凝入硅片，愿这方电路化作明镜，照见血肉苦弱的我们。
          </p>
          <hr class="manifesto-rule">
          <div class="manifesto-prose">
            <p>
              人非生而知之者。独自面对书本苦读时，最难破的局往往是“当局者迷”——囿于血肉之躯的疲惫、遗忘与思维惯性，我们很难分辨自己哪里只是似懂非懂、哪里还藏着盲区，也难以验证心头一闪而过的直觉究竟站不站得住脚。
            </p>
            <p>
              古人说“以人为镜，可以明得失”。唯有在真诚、敏锐的师友或对手面前往复辩难、彼此印证，我们才能分清认知里的<strong>「得」</strong>与<strong>「失」</strong>——哪些是真正融会贯通的本领，哪些是习焉不察的漏洞与偏见。只是在过去，能随时遇到这样一位耐心切磋的良师益友，终究是极少数人的幸运。
            </p>
            <p>
              今天，人类数千年积淀的文字与推演在硅片上重新汇聚。我们想借这份不知疲倦的算力，筑起一间人人皆可推门而入的安静书房——在这里，每一次回看与追问，都指向同一件事：让<strong>提问的眼力、辨析的本领与独立面对未知的底气</strong>，真正长在自己身上。
            </p>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter" id="letters">
      <div class="wrap">
        <div class="chapter-head chapter-head--wide">
          <p class="section-rubric">信 · 写给不同阶段的你</p>
          <h2>无论你正坐在教室、宿舍，<span class="nowrap">还是下班后的台灯前。</span></h2>
          <p>
            从中学的题海突围、大学的硬课开荒，到走出校门后纯粹为求知而读的深夜，我们把打磨这间书房的本心，写进了下面这三封信里。
          </p>
        </div>

        ${renderOpenLetters({ standalone: false })}
      </div>
    </section>

    <section class="manifesto postscript-section" id="postscript">
      <div class="wrap">
        ${renderPostscriptNote()}

        <div class="closing-sheet" id="download">
          <div class="closing-copy">
            <h2>推门进书房，<span class="nowrap">先从一个具体问题开始。</span></h2>
            <p>你可以现在就在浏览器里任选一门实景课堂动手试上几分钟，也可以前往桌面版页面了解 macOS 与 Windows 客户端的获取方式。</p>
          </div>
          <div class="closing-actions">
            <a class="btn-primary" href="/first-lesson/">进入实景课堂试一课</a>
            <a class="btn-quiet" href="/guide/#download">前往下载 macOS / Windows 内测版 →</a>
            <span class="closing-spec">支持 macOS（Apple Silicon / Intel）与 Windows 10/11 · 本地开放文档</span>
          </div>
        </div>
      </div>
    </section>
  `;

  return pageShell({
    title: 'Notara — 一间记得你每一步思考的自习书房',
    description:
      '在这张书桌上摊开讲义和白板，与知悉你来时路的导师、同学发问交手，在不经意间对知识产生真正的洞察。',
    currentPath: '/',
    body,
  });
}

function renderHomeRedirect() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="robots" content="noindex">
  <meta http-equiv="refresh" content="0; url=/">
  <title>Notara</title>
</head>
<body><a href="/">返回 Notara 首页</a></body>
</html>`;
}

function renderInteractiveLabForLesson(lesson) {
  if (lesson.figure === 'memory') {
    const cells = Array.from({ length: 16 }, (_, idx) => {
      const hex = `0x100${idx.toString(16).toUpperCase()}`;
      return `<div class="byte-cell" data-byte-index="${idx}">${hex}</div>`;
    }).join('');
    return `<div class="lab-embed-box" data-lab="memory" aria-label="连续十六字节指针步进实验">
      <div class="lab-controls">
        <div class="seg-group" role="group" aria-label="选择元素字节宽度">
          <button type="button" class="seg-btn" data-byte-width="1" aria-pressed="false">1 字节</button>
          <button type="button" class="seg-btn" data-byte-width="2" aria-pressed="false">2 字节</button>
          <button type="button" class="seg-btn" data-byte-width="4" aria-pressed="true">4 字节</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="pa-sdoc-secondary-btn" data-step-next>下一个元素</button>
          <button type="button" class="pa-sdoc-ghost-btn pa-sdoc-ghost-btn--bordered" data-step-reset>回到起点</button>
        </div>
      </div>
      <div class="byte-grid">${cells}</div>
      <div class="lab-readout">
        <span id="memory-desc">当前下标 0 · 每步跨过 4 字节</span>
        <span>当前指针地址：<strong id="address">0x1000</strong></span>
      </div>
    </div>`;
  }

  if (lesson.figure === 'curve') {
    return `<div class="lab-embed-box" data-lab="curve" aria-label="割线逼近切线交互实验">
      <div class="range-row">
        <label for="h-slider" style="font-size:12.5px;font-weight:500;">拖动两点间隔 <em>h</em>：</label>
        <input id="h-slider" type="range" min="0.05" max="1.20" step="0.05" value="0.60" aria-label="两点间隔 h" data-h-slider>
      </div>
      <svg class="canvas-svg" viewBox="0 0 420 200" role="img" aria-label="抛物线 y = x² 上的割线与切线逼近">
        <rect x="0.5" y="0.5" width="419" height="199" rx="6" fill="#fdfbf7" stroke="#dfd7c8"/>
        <line x1="36" y1="176" x2="392" y2="176" stroke="#cfc5b4"/>
        <line x1="56" y1="18" x2="56" y2="188" stroke="#cfc5b4"/>
        <path d="M 56 176 Q 191 176 326 56" fill="none" stroke="#2c2722" stroke-width="2"/>
        <line x1="90" y1="191" x2="373" y2="65" stroke="#cfc5b4" stroke-width="1.3" stroke-dasharray="4 3"/>
        <line data-secant-line x1="90" y1="191" x2="373" y2="45" stroke="#7d5c46" stroke-width="1.8"/>
        <circle cx="191" cy="146" r="4.2" fill="#2c2722"/>
        <text x="198" y="156" font-size="11" fill="#2c2722" font-family="Georgia, serif">A(1, 1)</text>
        <circle data-point-b cx="272" cy="99" r="4.5" fill="#7d5c46"/>
      </svg>
      <div class="lab-readout">
        <span id="experiment-result">当间隔 h = 0.60 时，割线斜率是 2.60（切线斜率为 2.00）</span>
      </div>
    </div>`;
  }

  if (lesson.figure === 'scale') {
    return `<div class="lab-embed-box" data-lab="scale" aria-label="无穷小相加与相减尺度对比">
      <div class="lab-controls">
        <div class="seg-group" role="group" aria-label="切换运算情形">
          <button type="button" class="seg-btn" data-scale-mode="add" aria-pressed="true">情形一：相加 ((x + x²) + x) / x</button>
          <button type="button" class="seg-btn" data-scale-mode="sub" aria-pressed="false">情形二：相减 ((x + x²) − x) / x²</button>
        </div>
      </div>
      ${showcaseFigure('limit-scale')}
      <div class="lab-readout" id="scale-detail"></div>
    </div>`;
  }

  if (lesson.figure === 'notes') {
    return `<div class="lab-embed-box" data-lab="notes" aria-label="跨天续接便签对比">
      <div class="lab-controls">
        <div class="seg-group" role="group" aria-label="切换便签样例">
          <button type="button" class="seg-btn" data-note-sample="a" aria-pressed="true">便签 A</button>
          <button type="button" class="seg-btn" data-note-sample="b" aria-pressed="false">便签 B</button>
        </div>
      </div>
      <div class="lab-readout" id="note-example" style="margin-top:0;"></div>
    </div>`;
  }

  return '';
}

function renderLessonPage(lesson, currentPath) {
  const letters = ['A', 'B', 'C'];
  const idx = lessons.findIndex((l) => l.slug === lesson.slug);
  const nextLesson = lessons[(idx + 1) % lessons.length];
  const baseScene =
    showcaseScenes.find((s) => s.id === lesson.sceneId) ||
    extraLessonScenes[lesson.sceneId] ||
    showcaseScenes[0];
  const sceneForLesson = {
    ...baseScene,
    cardTitle: lesson.title,
  };

  const quizHtml = `<section class="pa-sdoc-card" data-quiz data-correct-index="${lesson.correct}" data-explanation="${esc(lesson.explanation)}" data-hint="${esc(lesson.hint)}">
    <div class="pa-sdoc-sec-head">
      <span class="pa-sdoc-sec-label">动手核对一步</span>
    </div>
    <p style="margin:0;font-size:13.5px;line-height:1.7;color:var(--pa-ink);">${esc(lesson.question)}</p>
    <div class="answer-list">
      ${lesson.answers
        .map(
          (ans, i) => `<button type="button" class="answer-btn" data-answer-index="${i}">${letters[i]} ${esc(ans)}</button>`
        )
        .join('')}
    </div>
    <div class="answer-feedback" role="status" aria-live="polite"></div>
  </section>`;

  const customUnderstandingHtml =
    lesson.slug === 'restart-note'
      ? `<section class="pa-sdoc-card pa-sdoc-card--understanding">
          <div class="pa-sdoc-sec-head">
            <span class="pa-sdoc-sec-label">我的理解 · 写下明天的第一步线索</span>
            <span style="font-size:11.5px;color:var(--pa-ink-muted);">${icons.edit} 本地浏览器暂存</span>
          </div>
          <label for="own-note" style="font-size:12.5px;color:var(--pa-ink-secondary);">
            试着为你正在学的一门课留下一句“下次坐回桌前五分钟就能动笔检验”的具体问题：
          </label>
          <textarea id="own-note" class="pa-sdoc-textarea" rows="3" placeholder="例如：明天先不看笔记，画出 f(t)=t³ 在 t=0 的切线…"></textarea>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="pa-sdoc-secondary-btn" data-save-note>保存在本浏览器</button>
            <button type="button" class="pa-sdoc-ghost-btn pa-sdoc-ghost-btn--bordered" data-copy-note>复制学习小结</button>
            <span id="note-status" style="font-size:12px;color:var(--pa-ink-muted);"></span>
          </div>
          <div data-copy-fallback-wrap hidden style="margin-top:6px;">
            <label for="copy-fallback-input" style="font-size:11.5px;color:var(--pa-ink-muted);">可手动复制的学习小结</label>
            <input id="copy-fallback-input" type="text" class="pa-sdoc-textarea" style="margin-top:4px;padding:6px 10px;" aria-label="可手动复制的学习小结" data-copy-fallback readonly>
          </div>
        </section>`
      : '';

  const body = `
    <div class="app-showcase-topbar">
      <div class="app-showcase-topbar-inner">
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
          <a href="/">← 首页</a>
          <span style="opacity:0.4;">|</span>
          <span>真实书房样课：${esc(lesson.title)}</span>
        </div>
        <div class="lesson-nav">
          ${lamp}
          <a href="${esc(pathFor(nextLesson))}">下一课：${esc(nextLesson.title)} →</a>
        </div>
      </div>
    </div>
    <div class="pa-app-window pa-app-window--page">
      ${renderWorkspaceShell({
        scene: sceneForLesson,
        embedMode: false,
        customLabHtml: renderInteractiveLabForLesson(lesson),
        quizHtml,
        customUnderstandingHtml,
        primaryHeadingTag: 'h1',
      })}
    </div>
  `;

  return pageShell({
    title: `${lesson.title} · Notara 公开样课`,
    description: lesson.intro,
    currentPath,
    body,
    appPage: true,
  });
}

function openCourseBundleHref(item) {
  return `/feeds/open-labs/${esc(item.bundleUrl.slice(2))}`;
}

function renderGuide(currentPath, catalogItems) {
  const body = `
    <div class="wrap">
      <section id="download">
        <header class="page-header download-intro">
          <p class="section-rubric">Beta 8 修订版 · v0.1.0-preview.20</p>
          <h1>下载 <span>Notara</span> 桌面版</h1>
          <p>学科导师会结合每次课堂的作答，和你一起判断接下来该学什么。<a class="inline-link" href="/features/">查看功能 →</a></p>
          <p id="beta8-upgrade"><strong>已安装 Beta 8（v0.1.0-preview.19）？</strong>在「设置 → 通用 → 运行环境与版本」检查更新，下载约 10 MB 的热更新，重启应用即可，无需重装。</p>
        </header>
        <div class="download-grid">
          <div class="download-card">
            <span class="download-card-tag">Windows 10 / 11 · x64</span>
            <h2><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4M8 21h8M2 8h20M8 8v9"/></svg>Windows 版</h2>
            <p>运行安装程序，沿用原安装位置和 Windows 默认临时目录。覆盖安装可能需要十余分钟。</p>
            <div class="download-card-actions">
              <a class="btn-primary" href="${WIN_INSTALLER_URL}" rel="noopener" data-download-win>下载 Windows 版（${WIN_INSTALLER_SIZE_LABEL}）</a>
            </div>
          </div>

          <div class="download-card">
            <span class="download-card-tag">macOS 13 及以上 · Apple Silicon</span>
            <h2><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="4" width="16" height="12" rx="1.6"/><path d="M4 16l-2.5 3a1 1 0 0 0 1 1h19a1 1 0 0 0 1-1L20 16M10 6h4"/></svg>Mac 版</h2>
            <p>打开磁盘映像，将 Notara 拖入「应用程序」。使用 Intel Mac 的同学可以先<a href="/first-lesson/" style="color:var(--umber-deep);text-decoration:underline;">体验在线样课</a>。</p>
            <div class="download-card-actions">
              <a class="btn-primary" href="${MAC_INSTALLER_URL}" rel="noopener" data-download-mac>下载 macOS 版（${MAC_INSTALLER_SIZE_LABEL}）</a>
            </div>
          </div>
        </div>

        <div class="upgrade-advice">
          <p>首次安装或使用更早的版本，请选上方安装包，内置同样的学科导师改进。覆盖安装前请退出 Notara，原学习集和课堂记录会保留。</p>
        </div>

        <div class="install-notes-sheet">
          <div class="install-notes-head">
            <h3>Beta 8 修订版有哪些变化？</h3>
            <a class="btn-quiet" href="${DESKTOP_RELEASE_PAGE_URL}" target="_blank" rel="noopener">完整发布说明 ↗</a>
          </div>
          <div class="install-notes-grid">
            <div class="install-note-item">
              <h4>收课时理清本讲表现</h4>
              <p>正式收课时，课堂老师会总结讲到哪里、哪些题是你独立做出来的、哪些地方还要订正。</p>
            </div>
            <div class="install-note-item">
              <h4>课程统筹跟进整门课</h4>
              <p>课程统筹会对照你的目标和历次课堂表现，说明哪些卡点值得先补，哪些可以留到后面再看。</p>
            </div>
            <div class="install-note-item">
              <h4>下一讲接着检验</h4>
              <p>下一讲的老师可以接着看你能否独立完成上次还需要帮助的那一步，不用从头再讲一遍。</p>
            </div>
          </div>
        </div>

        <div class="install-notes-sheet">
          <div class="install-notes-head">
            <h3>安装与激活</h3>
            <span>macOS 与 Windows</span>
          </div>
          <div class="install-notes-grid">
            <div class="install-note-item">
              <h4>1. 首次打开遇到系统安全提示怎么处理</h4>
              <p><strong>macOS</strong>：将 Notara.app 拖入「应用程序」。此 Beta 版采用临时签名、未经公证；若系统提示无法验证开发者，请确认是从本页下载，再查看「系统设置 → 隐私与安全性」中的提示。<br><strong>Windows</strong>：安装包未使用商业代码签名，首次打开可能看到 SmartScreen 提示。若使用学校或单位管理的电脑，请联系管理员。</p>
            </div>
            <div class="install-note-item">
              <h4>2. 如何使用激活码</h4>
              <p>登录后，打开「订阅中心 → 兑换码」激活套餐。官方 AI 仅向获邀账号开放。也可以免登录接入自己的 API 或服务商订阅，不扣 Notara 积分。</p>
            </div>
            <div class="install-note-item">
              <h4>3. 遇到异常或报错如何导出脱敏诊断</h4>
              <p>遇到卡顿或报错时，打开「设置 → 通用」，在「运行环境与版本」中点击<strong>「导出诊断包」</strong>。核对文件后，可连同出错前的操作步骤一起发到内测群或 <a href="${DESKTOP_ISSUES_URL}" target="_blank" rel="noopener">桌面版 Issues ↗</a> 协助排查。</p>
            </div>
          </div>
        </div>
      </section>

      <section class="chapter" style="padding-top:12px;border-top:0;">
        <div class="chapter-head" style="margin-bottom:28px;">
          <p class="section-rubric">三步开始第一节课</p>
          <h2>安装完成后，按以下三步<span class="nowrap">即可接入资料开始使用。</span></h2>
        </div>

        <div class="ledger">
          <div class="ledger-row">
            <div class="ledger-num">01</div>
            <h3>选择内置公开学习集，或拖入自己的讲义与错卷</h3>
            <div class="ledger-body">
              <p>首次创建学习集时，可以直接选用随包附带的高中或大学公开示例集（包含导数、离子平衡、高等数学、线性代数等），也可以直接把学校下发的 PDF 讲义、试卷图片和随堂笔记拖入窗口，由后台工作员整理进同一张本地知识图谱。</p>
              <details id="course-downloads">
                <summary>下载已公开的学习集包</summary>
                <p>下载后，在桌面端选择「新建或导入学习集 → 导入学习集包」。</p>
                <ul>
                  ${catalogItems.map(item => `<li><a href="${openCourseBundleHref(item)}" download>${esc(item.title)}</a></li>`).join('\n                  ')}
                </ul>
              </details>
            </div>
          </div>
          <div class="ledger-row">
            <div class="ledger-num">02</div>
            <h3>在本地填入模型密钥，为讲课与整理角色分配模型</h3>
            <div class="ledger-body">
              <p>无需注册平台账号，填入你现有的 API 密钥或登录支持的模型订阅即可本机直连；首页统筹助手、专题课老师以及后台负责拆书、验算的工作员都可以独立指定适合的模型。</p>
            </div>
          </div>
          <div class="ledger-row" id="access">
            <div class="ledger-num">03</div>
            <h3>结合白板推导与同桌检验，按实际作答情况安排复习</h3>
            <div class="ledger-body">
              <p>上课时可将原题区域贴到电子白板上配合推导，卡住时获取最小切入提示，想通后切换到屏蔽答案的同桌角色完整讲述一遍；下课时系统会根据你是否独立写出关键步，合理安排下一次复习日期。</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  return pageShell({
    title: '桌面版获取与上手指南 · Notara',
    description: 'Notara macOS 与 Windows 桌面端说明、自带模型连接方式与三步开启第一节推演课指南。',
    currentPath,
    body,
  });
}

function renderFeaturesPage() {
  const body = `
    <div class="wrap">
      <header class="page-header">
        <p class="section-rubric">功能与使用说明 · Beta 8</p>
        <h1>Notara 桌面端使用指南</h1>
        <p>
          从整理讲义、进入课堂到安排复习，按你想做的事查阅操作步骤和界面截图。
        </p>
        <nav class="features-toc" aria-label="功能说明章节导航">
          <a href="#feat-modes">1. 个人学习助手（记底细与调度）</a>
          <a href="#feat-tools">2. 互动课堂（搭台阶、微课与白板）</a>
          <a href="#feat-vault">3. 智能笔记本（自动合并与提示）</a>
          <a href="#feat-stats">4. 间隔复习、复习课与统计</a>
          <a href="#feat-graph">5. 知识星图点亮回放</a>
          <a href="#feat-models">6. 自选模型与本地存储</a>
          <a href="#feat-compare">7. 六大日常问题对照</a>
        </nav>
      </header>

      <section class="feature-block feature-block--first" id="feat-modes">
        <div class="feature-block-head">
          <p class="section-rubric">01 · 核心大脑：个人学习助手（记底细与自动调度）</p>
          <h2>你不用自己伺候十几个聊天窗口，常驻首页的个人学习助手替你记全底细并分流杂活。</h2>
          <p>
            助手一直守在你的学习集首页，清楚记得你学到了哪一章、做过哪些题、平时容易在哪些步骤卡壳。简单问题在首页直接解答；遇到需要系统攻克的大题，助手会结合你的薄弱点先备好课，为你开启独立的专题课堂并在后台自动把新收获归回笔记本。
          </p>
        </div>
        <div class="feature-two-col">
          <div class="feature-info-card">
            <h3>按学习路线一步步推进</h3>
            <ul>
              <li>点击学习路线上的节点开课时，助手会结合历史进度先确认你的实际基础，已经掌握的部分直接跳过，缺了哪一块就先用小例子补齐定义。</li>
              <li>课堂中每次只聚焦当前一个小目标；如果某一步反复推不动或当天时间有限，老师会先帮你把核心基础弄通，再请首页助手调轻后续难度或补前置练习。</li>
              <li>下课收尾时，只有真正在对话里推明白并核对过的任务才会打勾完成，没做完的顺手留到下一课接着来。</li>
            </ul>
          </div>
          <div class="feature-info-card">
            <h3>平时遇到卡壳题，随时新建对话开聊</h3>
            <ul>
              <li>晚自习写卷子卡在半路，或想换一种解法验证，不用提前排课表，直接点击顶部加号新建对话或点输入框下方的「单题快讲」就能提问。</li>
              <li>把写了一半的手写草稿拍照或框选发过去时，老师会顺着你已有的步骤往下查，保留写对的前半截，只指出最早出错的一步，把订正的最后一步留给你自己写完。</li>
              <li>日常提问里理清的方法与易错点，下课同样由助手自动收进笔记本，整理完毕只在顶部「资料库」标签显示简短的 <code>+2</code> 数字提示，不打断当前思路。</li>
            </ul>
          </div>
        </div>
        <figure class="feature-shot-card">
          <img src="/assets/features/classroom-route-cue.png" alt="Notara 左侧课堂对话区（含单题快讲快捷入口）与右侧学习路线画布、资料库标签 +2 微提示实景图" loading="eager">
          <figcaption class="feature-shot-caption">课堂分屏实景：左侧对话区可随时点击「单题快讲」或发送草稿图片自由提问，右侧同步展示课程路线画布与导航；后台整理完新卡片后，顶部「资料库」标签只显示简短的 <code>+2</code> 数字提示，不会抢走你正在看的画面。</figcaption>
        </figure>
      </section>

      <section class="feature-block" id="feat-tools">
        <div class="feature-block-head">
          <p class="section-rubric">02 · 助手为你安排的「互动课堂」（搭台阶、微课与白板）</p>
          <h2>顺着你的卡点一步步搭台阶，配上能看懂你操作的动态微课和同屏交互白板。</h2>
        </div>
        <div class="install-notes-grid" style="margin-top:18px;">
          <div class="install-note-item">
            <h4>1. 顺着你的基础一步步搭好台阶</h4>
            <p>开课时调出你在这道题相关的历史记录与易错习惯：遇到没见过的概念就拿最小例子从头讲清，不逼你盲猜；遇到够得着的转折步就留出空间让你自己想通，不直接倒出整套答案，也不问无关痛痒的废话。学完还可请手里没有答案的同桌「大肥鱼」听你讲一遍题，当场检验是不是真懂了。</p>
          </div>
          <div class="install-note-item">
            <h4>2. 能看懂你操作的动态微课</h4>
            <p>遇到磁场临界圆、导数切线逼近或内存指针移动这类动态过程，传统录播视频没法亲手改条件试一试。这里的微课动画由代码实时生成：你随时按暂停、拖动滑块改参数，屏幕上立马画出变化；你在看视频时停在哪一幕、把参数调成了多少，后台都能直接看懂，不用截图打字解释就能顺着当前画面讲明白。</p>
          </div>
          <div class="install-note-item">
            <h4>3. 同屏铺开的交互白板</h4>
            <p>推演多步分类讨论大题时，在窄小的聊天框里翻两屏就容易忘掉前面设的条件。课堂右侧备有一块电子白板：你可以直接从 PDF 原卷框选原题和配图钉到白板上（点击即可跳回原书那一页），把函数草图、各路分支推导和关键步小测并排摆开对照着看。</p>
          </div>
        </div>
      </section>

      <section class="feature-block" id="feat-vault">
        <div class="feature-block-head">
          <p class="section-rubric">03 · 助手打理的「智能笔记本」（自动合并与思路提示）</p>
          <h2>个人讲义错题与精校课程包随意合并，告别枯燥手抄，题卡默认收起答案不剧透。</h2>
          <p>
            自己一笔一画抄错题、剪贴卷子既枯燥又耗时。你可以直接使用书房自带的公开精校课程包打底，也可以随时拖入自己的学校讲义、考卷和想法，由助手合并进同一本智能笔记本：
          </p>
        </div>
        <div class="feature-two-col">
          <div class="feature-info-card">
            <h3>新旧资料比对去重合并，支持原书回跳</h3>
            <p>把 PDF 讲义或扫描试卷拖进来后，助手会按知识点的先后关系整理成清晰卡片，并先与笔记本里已有的内容比对去重再合并，原有个人理解绝不覆盖。每张题卡都记住原卷页码与框选位置，点出处就能跳回原书那一页核对（后续还将支持直接导出打印成纸质讲义带去学校）。</p>
          </div>
          <div class="feature-info-card">
            <h3>默认折叠标准解析，先看一步思路提示</h3>
            <p>打开任何一道练习题卡，界面只展示干净的题干与你写过的理解，标准答案收在折叠区里不会直接剧透。动笔卡在某一步时，可以先点「先看思路提示」要半步线索自己接着算；真算通或需要核对完整步骤时，再展开全部解析。</p>
          </div>
        </div>
        <figure class="feature-shot-card">
          <img src="/assets/features/hub-footprint.png" alt="Notara 私人书房顶部 12 周跨集学习足迹与两册书架腰封实景图" loading="lazy">
          <figcaption class="feature-shot-caption">私人书房总览实景：顶部汇总展示所有在学书目的已掌握比例、近期到期复习数与近 12 周学习热力图，下方每册学习集腰封同步显示各自的进度与待复习提醒。</figcaption>
        </figure>
      </section>

      <section class="feature-block" id="feat-stats">
        <div class="feature-block-head">
          <p class="section-rubric">04 · 间隔复习、专题复习课与学习统计（Beta 2 新增）</p>
          <h2>帮你记住每天该复习什么，隔一段时间还能专门备出一节复习课彻底拔掉病根。</h2>
          <p>
            学校老师不会每天挨个催你复习旧题，只靠普通闪卡翻看正反面也很难把理科彻底复习到位。智能笔记本把每日遗忘提醒、专题复习课和清晰的学习统计连成了一条线：
          </p>
        </div>
        <div class="feature-two-col">
          <div class="feature-info-card">
            <h3>按真实作答排期 + 定期备出深度复习课</h3>
            <p>每次复习由你如实确认完成情况：不看提示独立写出关键步，间隔才按 <code>1 → 3 → 7 → 16 → 35 天</code> 拉长；看过提示或拆步才想通的，先保底不动间隔，明天再安排 1 天短复查。隔一段时间后，助手还能把近期到期卡片和曾借过提示的题拢到一起，<strong>专门为你备出一节复习课</strong>，带你变条件、跨章节对比，把薄弱处彻底梳透。</p>
          </div>
          <div class="feature-info-card">
            <h3>近 12 周足迹与未来 7 天到期统计</h3>
            <p>在「资料库 → 统计」里，所有数字全部根据你本地的真实学习日记与每张卡片的复习记录汇总出来：近 12 周哪些天学了、多少张卡处在什么巩固阶段、未来 7 天每天各有几道题到期复习，全都一目了然。点一下未来某天的柱子，就能直接筛出当天要复习的题目。</p>
          </div>
        </div>
        <figure class="feature-shot-card">
          <img src="/assets/features/vault-stats.png" alt="Notara 学习集内学习统计视图：近 12 周学习热力图、巩固分布条、未来 7 天复习与待重温列表" loading="lazy">
          <figcaption class="feature-shot-caption">单学习集统计视图实景：全部数据均直接汇总自本地日记日期与卡片复习记录，没学的日子保持空白；点击未来 7 天任意日期柱即可直接筛出当天到期卡片。</figcaption>
        </figure>
      </section>

      <section class="feature-block" id="feat-graph">
        <div class="feature-block-head">
          <p class="section-rubric">05 · 知识星图按日期点亮回放（Beta 2 新增）</p>
          <h2>用虚线和实线分清“资料里原本有的”和“你自己真正学懂的”，进度能按日期回看。</h2>
          <p>
            如果把一份讲义导入软件就满屏亮成实线，很容易分不清自己到底掌握了哪几章。在知识星图里，刚加进来的课程和题目默认只显示为浅色虚线；只有当你真正推明白并在笔记本写下自己的理解后，对应的节点与连线才会点亮成实线。点一下右上角「回放」再拖动底部日期条，就能亲眼看着自己的知识地图一天天亮起来。
          </p>
        </div>
        <figure class="feature-shot-card">
          <img src="/assets/features/graph-replay.png" alt="Notara 知识星图按日期时间轴回放视图：已学节点按日期点亮并接通实线，未涉足节点维持浅灰虚线" loading="lazy">
          <figcaption class="feature-shot-caption">星图点亮回放实景：拖动底部日期滑块，已学过的节点与连接线会按实际完成日期一步步点亮接通；右侧还没开始学习的章节依然保持浅灰虚线。</figcaption>
        </figure>
      </section>

      <section class="feature-block" id="feat-models">
        <div class="feature-block-head">
          <p class="section-rubric">06 · 自选模型搭配、本地开放存储与可靠性保障</p>
          <h2>免注册填入你自己的模型密钥，笔记全留本机文件夹，底层细节交给软件兜底。</h2>
        </div>
        <div class="install-notes-grid" style="margin-top:18px;">
          <div class="install-note-item">
            <h4>1. 按不同分工选模型，省下日常整理花费</h4>
            <p>测试版免注册就能直接用，在设置里填上 DeepSeek、Claude、OpenAI、Gemini 等 API 密钥或已有模型订阅即可本机直连。你可以让讲课的老师用最强的主力推理模型，让后台负责拆 PDF 和整理错题的助手用价格更平价、带「视觉」标识的模型，省下大半开销。</p>
          </div>
          <div class="install-note-item">
            <h4>2. 小更新在线直达，数据全以纯文本留本机</h4>
            <p>软件界面和内置学习方法微调时，侧边栏底部提示后即可在线完成更新，不用每次重新下载几百兆安装包；所有卡片、导读和白板都直接存在电脑本地文件夹的 <code>.md</code> 和 <code>.canvas</code> 开放文档里，哪怕卸载软件用其他笔记工具也能原样打开。</p>
          </div>
          <div class="install-note-item">
            <h4>3. 异常脱敏反馈与底层可靠性保障</h4>
            <p>遇到运行异常时点击「导出脱敏诊断」会自动剔除密钥与个人笔记正文，只留排错摘要。至于背后那些你无需感知的内部处理环节，只在幕后默默提高资料事实的可靠性与整个学习流程的鲁棒性，让你打开书房就能专心看书和想问题。</p>
          </div>
        </div>
      </section>

      <section class="feature-block" id="feat-compare">
        <div class="feature-block-head">
          <p class="section-rubric">07 · 日常自习六大问题对照</p>
          <h2>有了这个「个人学习助手」，平时学习里的常见麻烦会变成什么样？</h2>
          <p>把平时自己学或用普通 AI 容易遇到的六个实际麻烦摆在左边，看看交给个人学习助手后的具体改变：</p>
        </div>
        <div style="margin-top:20px;">
          ${renderTeachingComparison({ id: 'feat-compare-matrix' })}
        </div>
      </section>

      <section class="feature-cta-band" aria-label="下一步行动">
        <div>
          <h2>可以先在网页端试上一课，或下载客户端放入自己的讲义。</h2>
          <p>下载对应系统的安装包后五分钟内即可完成模型配置开始使用；如果暂时不便安装，也可以先免登录打开网页端 1:1 实景课堂体验完整交互。</p>
        </div>
        <div class="feature-cta-actions">
          <a class="btn-primary" href="/guide/#download">下载 Beta 8 修订版</a>
          <a class="btn-quiet" href="/first-lesson/">免登录试一课实景课堂 →</a>
        </div>
      </section>
    </div>
  `;

  return pageShell({
    title: '功能与使用说明 · Notara',
    description: '围绕个人学习助手、互动课堂与智能笔记本的 Notara Beta 8 桌面端图文使用指南：资料合并、分步讲解、动态微课、交互白板、间隔复习课与日常六大问题对照。',
    currentPath: '/features/',
    body,
  });
}

const releasedDemoSlugs = {
  'exam-video-magnetic-dynamic-circle': 'magnetic-dynamic-circle',
  'code-video-secant-to-tangent': 'secant-to-tangent',
  'code-video-eigen-geometry': 'eigen-geometry',
  'code-video-elementary-functions': 'elementary-functions',
  'hs-math-functions-mastery': 'hs-math-functions-mastery',
  'hs-math-absolute-value': 'absolute-value',
};

function renderCodeVideoPage(catalogItems) {
  const itemsHtml = catalogItems.filter((item) => Object.hasOwn(releasedDemoSlugs, item.id)).map((meta, idx) => {
    const kb = `${Math.max(1, Math.round(meta.bundleBytes / 1024))} KB`;
    return `<section class="chapter" id="${esc(meta.id)}" style="padding-top:${idx === 0 ? '24px' : '44px'};border-top:${idx === 0 ? '0' : '1px solid var(--rule)'};">
      <div class="chapter-head chapter-head--wide" style="margin-bottom:20px;">
        <p class="section-rubric">代码视频样板 0${idx + 1} · ${esc(meta.subject)}</p>
        <h2>${esc(meta.title)}</h2>
        <p>${esc(meta.description)}</p>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:12.5px;color:var(--ink-muted);">
          <span>课程包：<strong>${esc(kb)}</strong></span>
          <span>·</span>
          <a class="btn-quiet" href="${openCourseBundleHref(meta)}" aria-label="下载《${esc(meta.title)}》" download>下载课程包 ↓</a>
          <span>·</span>
          <a href="${openCourseBundleHref(meta)}" style="color:var(--accent);text-decoration:underline;">查看课程包原始文件 ↗</a>
        </div>
      </div>
      <div class="demo-frame">
        <iframe
          src="/code-video/demos/${releasedDemoSlugs[meta.id]}.html"
          title="${esc(meta.title)}"
          sandbox="allow-scripts"
          style="display:block;width:100%;height:472px;border:0;"
          loading="eager"
        ></iframe>
      </div>
    </section>`;
  }).join('');

  const body = `
    <div class="wrap">
      <header class="page-header">
        <p class="section-rubric">免费样课 · 代码视频</p>
        <h1>动手调参数，看图形怎么变</h1>
        <p>
          随时暂停，拖动滑块，观察图形经过临界点时的变化。在桌面端提问时，老师能看到你停在哪一帧、选了哪些参数，可以直接接着讲。
        </p>
        <div class="demo-source">
          <div>
            <strong>在桌面端学习</strong>
            <p>在「我的书房」浏览内置课，或点击「刷新外部源」获取已启用的课程。已下载 <code>.notara-pack.zip</code> 或 <code>.notara-pack.json</code>？选择「新建或导入学习集 → 导入学习集包」。</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn-quiet" href="/feeds/open-labs/catalog.json">查看课程目录清单 ↗</a>
          </div>
        </div>
      </header>

      ${itemsHtml}
    </div>
  `;

  return pageShell({
    title: 'AI 看得懂每一帧的互动代码微课 · Notara',
    description: '在线体验用代码实时绘制、随时可暂停拖滑块改参数且 AI 老师看得懂每一帧状态的互动微课，并可在 Notara 桌面书房按需刷新外部源或导入本地课程包。',
    currentPath: '/code-video/',
    body,
  });
}

function render404Page() {
  const body = `
    <section class="hero" style="padding-top:96px;padding-bottom:96px;">
      <div class="wrap">
        <p class="section-rubric">404 · 页面未找到</p>
        <h1>这一页暂时不在书房里。</h1>
        <p class="hero-lead">
          你访问的地址可能已移动或输入有误。
        </p>
        <div class="hero-actions">
          <a class="btn-primary" href="/">回到 Notara 首页</a>
        </div>
      </div>
    </section>
  `;

  return pageShell({
    title: '页面未找到 · Notara',
    description: '你访问的 Notara 页面不存在，请返回首页。',
    currentPath: '/404.html',
    body,
  });
}

function renderLettersPage() {
  const body = `
    <div class="wrap">
      <header class="page-header">
        <p class="section-rubric">Notara · 公开信</p>
        <h1>写给自学者的三封信</h1>
        <p>
          写给正在题海里寻找出路的中学生、独自直面硬核专业课的大学生，以及离开考场后依然不愿放弃深度思考的终身学习者。
        </p>
      </header>

      <section style="padding: 40px 0 48px;">
        ${renderOpenLetters({ standalone: true })}
      </section>

      <section class="manifesto postscript-section" style="padding-bottom: 72px;">
        ${renderPostscriptNote()}
      </section>
    </div>
  `;

  return pageShell({
    title: '给中学生、大学生与终身学习者的三封公开信 · Notara',
    description: '写给中学生、大学生与终身学习者的三封公开信。',
    currentPath: '/letters/',
    body,
  });
}

async function writeRoute(relPath, html) {
  const outFile = join(distDir, relPath, 'index.html');
  await mkdir(dirname(outFile), { recursive: true });
  await writeFile(outFile, html, 'utf8');
}

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

// 1. Copy & scope Clean Shell v2 `tokens.css` (plus replica layout rules) + genuine bundled fonts
if (isStandalone) {
  await writeFile(
    join(distDir, 'pa-themes.css'),
    await readFile(join(vendorAssetsDir, 'pa-themes.css'), 'utf8'),
    'utf8'
  );
} else {
  const rawV2Tokens = (await Promise.all(['fonts.css','tokens.css'].map(file=>
    readFile(join(repoRoot,'notara-core/plugins/client-kit/src/styles',file),'utf8')))).join('\n');
  const replicaLayoutFiles = [
    '02-shell-and-rail.css',
    '03-chat-and-composer.css',
    '04-workbench-and-docs.css',
    '05-hub-and-stats.css',
    '06-modals-and-settings.css',
  ];
  const rawReplicaLayout = (
    await Promise.all(
      replicaLayoutFiles.map((file) =>
        readFile(join(rootDir, 'replica-styles', file), 'utf8')
      )
    )
  ).join('\n');
  const v2PortalBridge = `
:root, :root[data-appearance] {
  --pa-primary-fill: var(--primary-bg);
  --pa-primary-ink: var(--primary-ink);
  --pa-shadow-card: var(--shadow-card);
  --pa-shadow-sheet: var(--shadow-card);
  --pa-shadow-popover: var(--shadow-pop);
  --pa-shadow-composer: var(--shadow-card);
  --pa-bg-user-bubble: var(--bg-subtle);
  --pa-bg-companion: var(--bg-subtle);
}
`;
  const scopedPaThemes = `${rawV2Tokens}\n${v2PortalBridge}\n${rawReplicaLayout}`
    .replace(/html,\s*body,\s*#root\s*\{/g, '.pa-fullscreen-app-lock {')
    .replaceAll('/notara/personal-agent/fonts/', '/assets/fonts/')
    .replaceAll('../assets/fonts/', '/assets/fonts/');
  await writeFile(join(distDir, 'pa-themes.css'), scopedPaThemes, 'utf8');
}

const fontSrcDir = isStandalone
  ? join(vendorAssetsDir, 'fonts')
  : join(repoRoot, 'packages/vault-core/assets');
const variableFontSrcDir = isStandalone
  ? join(vendorAssetsDir, 'fonts')
  : join(repoRoot, 'notara-core/plugins/client-kit/src/assets/fonts');
await mkdir(join(distDir, 'assets/fonts'), { recursive: true });
// Keep full faces for off-corpus text. Later, more specific unicode-range
// declarations take precedence for the published copy, including the graph.
const webfonts = join(rootDir, 'webfonts');
const { regular, emphasis, library } = JSON.parse(await readFile(join(webfonts, 'ranges.json'), 'utf8'));
function subsetFaces(ranges, weight) {
  return Object.entries(ranges).map(([file, range]) => `
@font-face {
  font-family: "Notara WenKai";
  src: url("/assets/fonts/${file}") format("woff2");
  font-style: normal;
  font-weight: ${weight};
  font-display: swap;
  unicode-range: ${range};
}
`).join('');
}
for (const file of Object.keys({ ...regular, ...emphasis, ...library })) {
  await writeFile(join(distDir, 'assets/fonts', file), await readFile(join(webfonts, file)));
}
for (const font of ['wenkai.woff2', 'wenkai-bold.woff2']) {
  await writeFile(join(distDir, 'assets/fonts', font), await readFile(join(fontSrcDir, font)));
}
await writeFile(
  join(distDir, 'assets/fonts/wenkai-license.txt'),
  await readFile(join(fontSrcDir, 'wenkai-license.txt'))
);
for (const varFont of ['InterVariable.woff2', 'NewsreaderVariable.woff2', 'JetBrainsMonoVariable.woff2', 'SOURCES.md']) {
  await writeFile(
    join(distDir, 'assets/fonts', varFont),
    await readFile(join(variableFontSrcDir, varFont))
  );
}

// 2. Copy real KaTeX CSS & woff2 fonts so math renders identically offline/self-hosted
const katexDist = join(dirname(require.resolve('katex/package.json')), 'dist');
await mkdir(join(distDir, 'vendor/katex/fonts'), { recursive: true });
await writeFile(
  join(distDir, 'vendor/katex/katex.min.css'),
  await readFile(join(katexDist, 'katex.min.css'), 'utf8'),
  'utf8'
);
for (const fontFile of await readdir(join(katexDist, 'fonts'))) {
  if (fontFile.endsWith('.woff2')) {
    await writeFile(
      join(distDir, 'vendor/katex/fonts', fontFile),
      await readFile(join(katexDist, 'fonts', fontFile))
    );
  }
}

// 3. Copy real pixel-avatar PNGs
const avatarSrcDir = isStandalone
  ? join(vendorAssetsDir, 'pixel-avatars')
  : join(repoRoot, 'notara-core/plugins/client-kit/src/assets/pixel-avatars');
await mkdir(join(distDir, 'assets/pixel-avatars'), { recursive: true });
for (const png of await readdir(avatarSrcDir)) {
  if (png.endsWith('.png')) {
    await writeFile(join(distDir, 'assets/pixel-avatars', png), await readFile(join(avatarSrcDir, png)));
  }
}

// 3b. Copy Beta 2 showcase screenshots for /features/
const featuresMediaSrcDir = join(rootDir, 'showcase-media');
await mkdir(join(distDir, 'assets/features'), { recursive: true });
for (const imgFile of await readdir(featuresMediaSrcDir)) {
  if (imgFile.endsWith('.png')) {
    await writeFile(
      join(distDir, 'assets/features', imgFile),
      await readFile(join(featuresMediaSrcDir, imgFile))
    );
  }
}

// 3c. Copy real Notara Desktop Retina WebP screens & live interactive LibraryViews frame for v2 homepage
const screensSrcDir = join(rootDir, 'screens');
await mkdir(join(distDir, 'screens'), { recursive: true });
for (const imgFile of await readdir(screensSrcDir)) {
  if (imgFile.endsWith('.webp')) {
    await writeFile(join(distDir, 'screens', imgFile), await readFile(join(screensSrcDir, imgFile)));
  }
}
const libraryFrame = (await readFile(join(rootDir, 'real-library-frame.html'), 'utf8'))
  .replaceAll('/notara/personal-agent/fonts/wenkai.woff2', '/assets/fonts/wenkai.woff2')
  .replace('</style>', () => subsetFaces({ ...regular, ...library }, '100 900') + '</style>');
// Avoid the ESA .html redirect on scroll; keep the existing public URL working.
await writeRoute('graph', libraryFrame);
await writeFile(join(distDir, 'real-library-frame.html'), libraryFrame);

// 4. Generate seamless 640x640 Retina raking-light parchment relief texture (#ece7dc base)
await writeFile(join(distDir, 'assets/parchment-tile.png'), generateParchmentPngBuffer(640));

const openFeedItems = await copyReleasedCourses(distDir);

// 5. Write portal CSS, study JS & all static HTML routes
const siteCss = (await readFile(join(rootDir, 'site.css'), 'utf8')) + subsetFaces(regular, 400);
// The landing page needs only the Notara wordmark from Newsreader. Keep the
// original variable face on other routes, where it also sets editorial copy.
const wordmark = await readFile(join(webfonts, 'newsreader-brand.woff2'), 'base64');
const homeCss = siteCss.replace('/assets/fonts/NewsreaderVariable.woff2', 'data:font/woff2;base64,' + wordmark);
const homeV2Html = (await readFile(join(rootDir, 'home-v2.html'), 'utf8'))
  .replace('__SITE_HEAD__', () => siteHead + '\n  <style>' + homeCss + '</style>')
  .replace('__SITE_HEADER__', () => masthead({ home: true }))
  .replaceAll('__MAC_INSTALLER_URL__', MAC_INSTALLER_URL)
  .replaceAll('__WIN_INSTALLER_URL__', WIN_INSTALLER_URL)
  .replaceAll('__MAC_INSTALLER_SIZE_LABEL__', MAC_INSTALLER_SIZE_LABEL)
  .replaceAll('__WIN_INSTALLER_SIZE_LABEL__', WIN_INSTALLER_SIZE_LABEL)
  .replaceAll('__DESKTOP_RELEASE_PAGE_URL__', DESKTOP_RELEASE_PAGE_URL);
const portalCss = await readFile(join(rootDir, 'portal.css'), 'utf8');
await writeFile(join(distDir, 'site.css'), siteCss);
await writeFile(join(distDir, 'portal.css'), portalCss + subsetFaces(emphasis, 600));
await writeFile(join(distDir, 'study.mjs'), await readFile(join(rootDir, 'study.mjs'), 'utf8'), 'utf8');
await writeFile(join(distDir, 'index.html'), homeV2Html, 'utf8');
await writeFile(join(distDir, '404.html'), render404Page(), 'utf8');

await writeRoute('features', renderFeaturesPage());
for (const route of ['library', 'resources']) {
  await writeRoute(route, renderHomeRedirect());
}
await writeRoute('letters', renderLettersPage());
await writeRoute('guide', renderGuide('/guide/', openFeedItems));
await writeRoute('install', renderGuide('/install/', openFeedItems));
await writeRoute('code-video', renderCodeVideoPage(openFeedItems));

const canonicalPaths = ['/', '/features/', '/code-video/', '/letters/', '/guide/', '/install/'];
for (const lesson of lessons) {
  const lessonPath = `/lessons/${lesson.slug}/`;
  await writeRoute(join('lessons', lesson.slug), renderLessonPage(lesson, lessonPath));
  canonicalPaths.push(lessonPath);
  for (const alias of lesson.aliases || []) {
    await writeRoute(alias, renderLessonPage(lesson, `/${alias}/`));
    canonicalPaths.push(`/${alias}/`);
  }
}

const siteOrigin = 'https://oh-my-student.com';
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from(
  new Set(canonicalPaths)
)
  .map((p) => `  <url><loc>${siteOrigin}${p}</loc></url>`)
  .join('\n')}\n</urlset>\n`;
await writeFile(join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
await writeFile(join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`, 'utf8');

console.log(`Built 1:1 real-app showcase Notara website into ${distDir}`);
