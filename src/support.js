import {
  CHROME_WEB_STORE_URL,
  GITHUB_REPO_URL,
  AUTHOR_URL,
  getSiteUrl,
  isCanonicalHost
} from "./seo.js";

export const PRODUCT_SOURCE_LABELS = {
  clearnote: "轻译 ClearNote",
  "video-translation": "视频翻译",
  classbook: "Classbook",
  fitnessgpt: "FitnessGPT"
};

export const PROBLEM_REPORT_PLAN_PREFIX = "problem-report:";

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function normalizeProductSource(raw) {
  const key = String(raw || "")
    .trim()
    .toLowerCase()
    .slice(0, 40);
  if (!key) return "";
  if (!/^[a-z0-9-]+$/.test(key)) return "";
  return key;
}

export function productSourceLabel(source) {
  const key = normalizeProductSource(source);
  if (!key) return "";
  return PRODUCT_SOURCE_LABELS[key] || key;
}

export function renderSupportHtml(requestUrl, env = {}) {
  const siteUrl = getSiteUrl(env);
  const canonical = isCanonicalHost(requestUrl, env);
  const robotsContent = canonical ? "index, follow" : "noindex, follow";
  const fromParam = normalizeProductSource(requestUrl.searchParams.get("from"));
  const sourceLabel = productSourceLabel(fromParam);
  const sourceLine = sourceLabel
    ? `<p class="source-line" id="support-source">来自：${escapeHtml(sourceLabel)}</p>`
    : `<p class="source-line" id="support-source" hidden></p>`;

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}/support#webpage`,
    url: `${siteUrl}/support`,
    name: "支持与帮助 (Support & FAQ) — 轻译 ClearNote (desk.minghao.si)",
    description:
      "轻译 ClearNote 浏览器插件官方支持页面（非 clearnote.app 笔记软件）：安装排查、常见问题、问题反馈与开发者联系方式。",
    inLanguage: ["zh-CN", "en"],
    dateModified: "2027-01-01",
    isPartOf: { "@type": "WebSite", url: `${siteUrl}/`, name: "轻译 ClearNote" },
    about: { "@id": `${siteUrl}/#software` }
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>支持与帮助 (Support &amp; FAQ) — 轻译 ClearNote (desk.minghao.si)</title>
  <meta name="description" content="轻译 ClearNote 浏览器插件官方支持页面（非 clearnote.app 笔记软件）：安装排查、常见问题、问题反馈与开发者联系方式。" />
  <meta name="robots" content="${robotsContent}" />
  <link rel="canonical" href="${siteUrl}/support" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="轻译 ClearNote" />
  <meta property="og:url" content="${siteUrl}/support" />
  <meta property="og:title" content="支持与帮助 (Support &amp; FAQ) — 轻译 ClearNote (desk.minghao.si)" />
  <meta property="og:description" content="轻译 ClearNote 浏览器插件官方支持页面（非 clearnote.app 笔记软件）：安装排查、常见问题、问题反馈与开发者联系方式。" />
  <meta property="og:image" content="${siteUrl}/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="支持与帮助 (Support &amp; FAQ) — 轻译 ClearNote (desk.minghao.si)" />
  <meta name="twitter:description" content="轻译 ClearNote 浏览器插件官方支持页面（非 clearnote.app 笔记软件）：安装排查、常见问题、问题反馈与开发者联系方式。" />
  <meta name="twitter:image" content="${siteUrl}/og-image.png" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta name="theme-color" content="#F7F5EE" />
  <script type="application/ld+json">${jsonLd}</script>
  <style>
    :root {
      --paper: #F7F5EE;
      --card: #FFFFFF;
      --ink: #18221F;
      --ink-2: #374151;
      --muted: #6B7280;
      --accent: #177961;
      --border: #E3E8E5;
      --warn-bg: #FEF9E7;
      --warn-border: #F5D782;
    }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif;
      background: var(--paper);
      color: var(--ink);
      line-height: 1.78;
      padding: 36px 20px 80px;
      margin: 0;
    }
    .card {
      max-width: 820px;
      margin: 0 auto;
      background: var(--card);
      border: 1.5px solid var(--border);
      border-radius: 18px;
      padding: 36px 40px;
    }
    .top-nav {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin: 0 0 20px;
      font-size: 14px;
    }
    .top-nav__links { display: flex; flex-wrap: wrap; gap: 16px; }
    h1 { font-size: 28px; margin: 0 0 8px; color: #125E4B; line-height: 1.3; }
    h2 { font-size: 19px; margin: 28px 0 10px; color: var(--ink); }
    p, li { font-size: 15px; color: var(--ink-2); }
    ul, ol { padding-left: 22px; }
    li { margin-bottom: 6px; }
    .meta { color: var(--muted); font-size: 13.5px; margin: 0 0 18px; }
    .notice {
      background: var(--warn-bg);
      border: 1px solid var(--warn-border);
      border-radius: 12px;
      padding: 14px 16px;
      margin: 18px 0 24px;
      font-size: 14px;
      color: var(--ink);
    }
    code { background: #F3F5F4; padding: 2px 6px; border-radius: 5px; font-size: 13px; }
    a { color: var(--accent); text-decoration: none; font-weight: 500; }
    a:hover { text-decoration: underline; }
    .feedback-box {
      background: #F8FAF9;
      border: 1.5px solid var(--border);
      border-radius: 14px;
      padding: 18px 18px 16px;
      margin: 8px 0 8px;
    }
    .feedback-box h2 { margin-top: 0; }
    .source-line {
      margin: 0 0 12px;
      font-size: 13.5px;
      color: var(--muted);
      font-weight: 600;
    }
    .feedback-box label {
      display: block;
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
      margin: 0 0 8px;
    }
    .feedback-box textarea,
    .feedback-box input[type="email"] {
      width: 100%;
      border: 1.5px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
      font: inherit;
      color: var(--ink);
      background: #fff;
    }
    .feedback-box textarea { min-height: 120px; resize: vertical; }
    .optional-label {
      display: block;
      margin: 14px 0 8px;
      font-size: 14px;
      font-weight: 600;
      color: var(--ink-2);
    }
    .feedback-actions { margin-top: 14px; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .feedback-box button {
      appearance: none;
      border: 1.5px solid #125E4B;
      background: #177961;
      color: #fff;
      font: inherit;
      font-weight: 700;
      border-radius: 10px;
      padding: 9px 16px;
      cursor: pointer;
    }
    .feedback-box button:disabled { opacity: 0.65; cursor: wait; }
    .form-status { margin: 10px 0 0; font-size: 14px; color: var(--ink-2); }
    .form-status.error { color: #9B1C1C; }
    .form-success {
      margin: 0;
      font-size: 15.5px;
      font-weight: 700;
      color: #125E4B;
    }
    .footer-bar {
      margin-top: 36px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
      font-size: 13.5px;
      color: var(--muted);
    }
    @media (max-width: 640px) {
      .card { padding: 24px 20px; }
      h1 { font-size: 23px; }
    }
  </style>
</head>
<body>
  <main class="card">
    <nav class="top-nav" aria-label="页面导航">
      <a href="/">← 返回轻译 ClearNote 官网 (desk.minghao.si)</a>
      <div class="top-nav__links">
        <a href="/privacy">隐私政策</a>
        <a href="/support">支持与 FAQ</a>
        <a href="/terms">使用条款</a>
        <a href="${CHROME_WEB_STORE_URL}" target="_blank" rel="noopener noreferrer">Chrome 应用商店 ↗</a>
      </div>
    </nav>

    <h1>支持与帮助 (Support &amp; FAQ)</h1>
    <p class="meta">最后更新 / Last Updated: 2027-01-01 · 轻译 ClearNote 官方支持中心</p>

    <div class="notice" role="note">
      <strong>品牌消歧声明 / Disambiguation：</strong>
      轻译 ClearNote（官网 <a href="${siteUrl}/">desk.minghao.si</a>）是由 <a href="${AUTHOR_URL}" target="_blank" rel="noopener">Li Minghao（李命好）</a> 开发的免费开源浏览器翻译与语法纠错插件，<strong>不是 <code>clearnote.app</code> 笔记软件</strong>，与任何同名笔记/学习应用均无关联。<br />
      <em>ClearNote (desk.minghao.si) is an independent browser extension for Chinese-English workplace translation and grammar checking. It is NOT affiliated with the <code>clearnote.app</code> note-taking app.</em>
    </div>

    <section class="feedback-box" id="problem-feedback" aria-labelledby="feedback-heading">
      <h2 id="feedback-heading">使用中遇到问题？告诉我们</h2>
      ${sourceLine}
      <form id="support-feedback-form" novalidate>
        <label for="problem-text">你在使用中遇到了什么问题？</label>
        <textarea id="problem-text" name="problem" required maxlength="2000" placeholder="只需写你遇到的问题。"></textarea>
        <label class="optional-label" for="contact-email">联系邮箱（选填）</label>
        <input id="contact-email" name="email" type="email" maxlength="200" autocomplete="email" placeholder="方便回复时再留，可不填" />
        <div class="feedback-actions">
          <button type="submit" id="support-submit">提交问题</button>
        </div>
        <p class="form-status" id="support-form-status" role="status"></p>
      </form>
      <p class="form-success" id="support-form-success" hidden>已收到，谢谢你的反馈。</p>
    </section>

    <h2>1. 常见问题与快速排查 (FAQ &amp; Troubleshooting)</h2>
    <ul>
      <li><strong>找不到图标怎么办？</strong> 安装后点击 Chrome 右上角「拼图」图标，将「轻译 ClearNote」点击图钉固定到工具栏，点击即可打开弹窗或右侧边栏。</li>
      <li><strong>双击复制（Cmd+C / Ctrl+C × 2）没反应？</strong> 浏览器限制插件在 <code>chrome://</code> 系统页、Chrome 应用商店页以及未刷新过的旧标签页运行内容脚本；请在普通网页（如 Gmail、Slack、GitHub、X）刷新后重试。</li>
      <li><strong>偶发翻译限流或超时？</strong> v1.0.2 已内置多通道容灾与熔断重试；点击卡片上的「点击重试」按钮，或在侧边栏重新触发即可自动切换备用通道。</li>
      <li><strong>需要申请 API Key 或注册账号吗？</strong> 不需要。轻译 ClearNote 免费开源、零配置开箱即用。</li>
      <li><strong>这是 clearnote.app 笔记软件吗？</strong> 不是。如果你在寻找日本/台湾学习笔记分享 App <code>clearnote.app</code> 或其他同名笔记扩展，请前往对应软件官网；本页仅提供「轻译 ClearNote」英文办公翻译与语法纠错浏览器插件支持。</li>
    </ul>

    <h2>2. 问题反馈、功能建议与隐私请求</h2>
    <ul>
      <li><strong>Bug 反馈与源码审查（推荐）</strong>：<a href="https://github.com/moose-lab/clearnote-extension/issues" target="_blank" rel="noopener noreferrer">GitHub Issues (moose-lab/clearnote-extension) ↗</a></li>
      <li><strong>X (Twitter) 联系开发者</strong>：<a href="https://x.com/liminghao001" target="_blank" rel="noopener noreferrer">@liminghao001 ↗</a></li>
      <li><strong>小红书主页</strong>：<a href="https://www.xiaohongshu.com/user/profile/63ba6a3c0000000026006a28" target="_blank" rel="noopener noreferrer">联系作者 ↗</a></li>
      <li><strong>开发者主站</strong>：<a href="${AUTHOR_URL}" target="_blank" rel="noopener">李命好的技术博客 (www.minghao.si) ↗</a></li>
    </ul>

    <h2>3. 官方安装与合规文档</h2>
    <ul>
      <li>官网与在线体验：<a href="${siteUrl}/">${siteUrl}/</a></li>
      <li>Chrome 官方应用商店：<a href="${CHROME_WEB_STORE_URL}" target="_blank" rel="noopener noreferrer">轻译 ClearNote 商店页 ↗</a></li>
      <li>隐私权政策：<a href="/privacy">${siteUrl}/privacy</a></li>
      <li>使用条款：<a href="/terms">${siteUrl}/terms</a></li>
    </ul>

    <footer class="footer-bar">
      <span>© 2026 轻译 ClearNote · Crafted by <a href="${AUTHOR_URL}" target="_blank" rel="noopener">Li Minghao</a></span>
      <span>
        <a href="/">官网首页</a> ·
        <a href="/privacy">隐私政策</a> ·
        <a href="/support">支持与帮助</a> ·
        <a href="/terms">使用条款</a> ·
        <a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 源码</a>
      </span>
    </footer>
  </main>
  <script>
    (function () {
      var SOURCE_LABELS = ${JSON.stringify(PRODUCT_SOURCE_LABELS)};
      var PLAN_PREFIX = ${JSON.stringify(PROBLEM_REPORT_PLAN_PREFIX)};
      var form = document.getElementById("support-feedback-form");
      var problemEl = document.getElementById("problem-text");
      var emailEl = document.getElementById("contact-email");
      var statusEl = document.getElementById("support-form-status");
      var successEl = document.getElementById("support-form-success");
      var submitBtn = document.getElementById("support-submit");
      var sourceEl = document.getElementById("support-source");
      var params = new URLSearchParams(window.location.search);
      var from = String(params.get("from") || "").trim().toLowerCase();
      if (from && sourceEl && sourceEl.hidden) {
        var label = SOURCE_LABELS[from] || from;
        sourceEl.hidden = false;
        sourceEl.textContent = "来自：" + label;
      }

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var problem = String(problemEl.value || "").trim();
        var email = String(emailEl.value || "").trim();
        statusEl.className = "form-status";
        if (!problem) {
          statusEl.className = "form-status error";
          statusEl.textContent = "请先写下你遇到的问题。";
          problemEl.focus();
          return;
        }
        submitBtn.disabled = true;
        statusEl.textContent = "正在提交…";
        var payload = {
          preferredPlan: PLAN_PREFIX + (from || "unknown"),
          noteOrContact: problem
        };
        if (email) payload.contactEmail = email;
        fetch("/api/survey", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(function (res) { return res.json().then(function (data) { return { res: res, data: data }; }); })
          .then(function (result) {
            if (!result.res.ok || !result.data || !result.data.ok) {
              throw new Error((result.data && result.data.error) || "submit_failed");
            }
            form.hidden = true;
            successEl.hidden = false;
          })
          .catch(function () {
            submitBtn.disabled = false;
            statusEl.className = "form-status error";
            statusEl.textContent = "提交失败，请稍后再试。";
          });
      });
    })();
  </script>
</body>
</html>`;
}
