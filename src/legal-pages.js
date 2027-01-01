import {
  CHROME_WEB_STORE_URL,
  GITHUB_REPO_URL,
  AUTHOR_URL,
  getSiteUrl,
  isCanonicalHost
} from "./seo.js";

function pageChrome({ title, description, path, dateModified, robotsContent, siteUrl, bodyHtml }) {
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${siteUrl}${path}#webpage`,
    url: `${siteUrl}${path}`,
    name: title,
    description,
    inLanguage: ["zh-CN", "en"],
    dateModified,
    isPartOf: { "@type": "WebSite", url: `${siteUrl}/`, name: "轻译 ClearNote" },
    about: { "@id": `${siteUrl}/#software` }
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="${robotsContent}" />
  <link rel="canonical" href="${siteUrl}${path}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="轻译 ClearNote" />
  <meta property="og:url" content="${siteUrl}${path}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${siteUrl}/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${siteUrl}/og-image.png" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <meta name="theme-color" content="#F7F5EE" />
  <script type="application/ld+json">${jsonLd}</script>
  <style>
    :root{--paper:#F7F5EE;--card:#FFFFFF;--ink:#18221F;--ink-2:#374151;--muted:#6B7280;--accent:#177961;--border:#E3E8E5;--warn-bg:#FEF9E7;--warn-border:#F5D782;}
    *{box-sizing:border-box;}
    body{font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB",system-ui,sans-serif;background:var(--paper);color:var(--ink);line-height:1.78;padding:36px 20px 80px;margin:0;}
    .card{max-width:820px;margin:0 auto;background:var(--card);border:1.5px solid var(--border);border-radius:18px;padding:36px 40px;}
    .top-nav{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin:0 0 20px;font-size:14px;}
    .top-nav__links{display:flex;flex-wrap:wrap;gap:16px;}
    h1{font-size:28px;margin:0 0 8px;color:#125E4B;line-height:1.3;}
    h2{font-size:19px;margin:28px 0 10px;color:var(--ink);}
    h3{font-size:16px;margin:20px 0 8px;color:var(--ink);}
    p,li{font-size:15px;color:var(--ink-2);}
    ul,ol{padding-left:22px;}
    li{margin-bottom:6px;}
    hr{border:none;border-top:1px solid #E5E7EB;margin:36px 0;}
    .meta{color:var(--muted);font-size:13.5px;margin:0 0 18px;}
    .notice{background:var(--warn-bg);border:1px solid var(--warn-border);border-radius:12px;padding:14px 16px;margin:18px 0 24px;font-size:14px;color:var(--ink);}
    table{width:100%;border-collapse:collapse;margin:14px 0 20px;font-size:14px;}
    th,td{border:1px solid var(--border);padding:10px 12px;text-align:left;vertical-align:top;}
    th{background:#F8FAF9;color:var(--ink);font-weight:600;}
    code{background:#F3F5F4;padding:2px 6px;border-radius:5px;font-size:13px;}
    a{color:var(--accent);text-decoration:none;font-weight:500;}
    a:hover{text-decoration:underline;}
    .footer-bar{margin-top:36px;padding-top:20px;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;font-size:13.5px;color:var(--muted);}
    @media (max-width:640px){.card{padding:24px 20px;}h1{font-size:23px;}}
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
    ${bodyHtml}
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
</body>
</html>`;
}

function robotsFor(requestUrl, env) {
  return isCanonicalHost(requestUrl, env) ? "index, follow" : "noindex, follow";
}

export function renderPrivacyHtml(requestUrl, env = {}) {
  const siteUrl = getSiteUrl(env);
  const bodyHtml = `
    <h1>轻译 ClearNote 隐私政策 (Privacy Policy)</h1>
    <p class="meta">生效与最后更新日期 / Last Updated: 2027-01-01 · 适用对象：轻译 ClearNote 浏览器插件（desk.minghao.si）</p>
    <div class="notice" role="note"><strong>品牌消歧声明 / Disambiguation：</strong>
      轻译 ClearNote（官网 <a href="${siteUrl}/">desk.minghao.si</a>）是由 <a href="${AUTHOR_URL}" target="_blank" rel="noopener">Li Minghao（李命好）</a> 开发的免费开源浏览器翻译与语法纠错插件，<strong>不是 <code>clearnote.app</code> 笔记软件</strong>，与任何同名笔记/学习应用均无关联。<br />
      <em>ClearNote (desk.minghao.si) is an independent browser extension for Chinese-English workplace translation and grammar checking. It is NOT affiliated with the <code>clearnote.app</code> note-taking app.</em>
    </div>
    <h2>1. 数据最小化与本地优先原则</h2>
    <p>「轻译 ClearNote」（以下简称“本扩展”）是一款面向日常英文办公的浏览器中英互译与职场英文语法纠错工具。我们坚持<strong>零账号、数据最小化与本地优先</strong>原则：</p>
    <ul>
      <li><strong>无需注册登录</strong>：不收集姓名、手机号、账号密码、支付信息或设备指纹。</li>
      <li><strong>不追踪浏览历史</strong>：不会在后台静默抓取或上传您访问的网页 URL、Cookie 或浏览记录。</li>
      <li><strong>绝不出售数据</strong>：不会将任何用户文本用于广告定向、画像售卖或第三方商业变现。</li>
    </ul>
    <h2>2. 浏览器权限逐项用途说明</h2>
    <table>
      <thead><tr><th style="width:24%;">权限</th><th>用途与触发条件</th></tr></thead>
      <tbody>
        <tr><td><code>storage</code></td><td>在本地 <code>chrome.storage.local</code> 保存界面偏好（中文/英文讲解语言、触发开关）与最多 8 条最近查询记录；在 <code>chrome.storage.session</code> 保存会话级翻译缓存，关闭浏览器即自动清除。</td></tr>
        <tr><td><code>clipboardRead</code></td><td>仅在您主动开启「剪贴板伴读」开关或触发「连按两次复制」快捷键时读取当前剪贴板文本用于即时翻译，可随时一键关闭。</td></tr>
        <tr><td><code>sidePanel</code></td><td>在 Chrome 原生侧边栏固定显示翻译与语法纠错工作台，不遮挡邮件或聊天窗口。</td></tr>
        <tr><td><code>contextMenus</code></td><td>在网页选中文本的右键菜单中提供「翻译 / 检查英文语法」快捷入口。</td></tr>
        <tr><td><code>host_permissions</code> 与内容脚本</td><td>内容脚本用于响应用户主动划词或双击复制唤起浮窗卡片及输入框一键替换；API 域名权限仅用于后台 Service Worker 发起 HTTPS 翻译与语法检查请求，避免跨域阻塞。</td></tr>
      </tbody>
    </table>
    <h2>3. 文本传输路径与第三方处理方</h2>
    <ul>
      <li><strong>仅用户主动触发</strong>：只有当您在插件输入框输入/粘贴、划词点击、双击复制或开启剪贴板伴读时，当前选中/输入的文本才会被处理。</li>
      <li><strong>瞬时加密传输（无日志）</strong>：待翻译或待检查文本经 HTTPS 实时发送至翻译/语法接口（包括 ClearNote 无日志边缘网关 <code>clearnote-service.moosemosse19.workers.dev</code>、Google Translate <code>translate.googleapis.com</code> / <code>clients5.google.com</code>、MyMemory <code>api.mymemory.translated.net</code>、LanguageTool <code>api.languagetool.org</code>），或优先在支持 Chrome 138+ 端侧 <code>Translator</code> API 的设备本地完成翻译。开发者服务器<strong>不记录、不持久化存储</strong>您的日常翻译与写作文本。</li>
      <li><strong>自愿参与的产品调研问卷</strong>：仅当您主动点击并提交插件内「进阶功能需求征集」表单时，您主动勾选的功能偏好及自愿填写的备注/联系邮箱才会加密写入调研存储（Cloudflare KV），仅用于排期评估与内测通知。</li>
      <li><strong>自愿提交的问题反馈</strong>：仅当您在官网支持页主动提交问题时，我们才会保存您写下的问题描述、来源产品、提交时间，以及您自愿留下的联系邮箱。我们不会自动收集翻译文本、剪贴板内容或网页内容。</li>
    </ul>
    <h2>4. 数据保留、用户控制与删除方式</h2>
    <ul>
      <li><strong>本地数据</strong>：可在插件内一键清空最近记录、关闭剪贴板监听，或直接卸载扩展，浏览器将自动清除全部本地存储数据。</li>
      <li><strong>自愿调研与问题反馈记录删除</strong>：如您曾提交过自愿调研或支持页问题反馈并希望删除该记录，请通过 <a href="https://github.com/moose-lab/clearnote-extension/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a> 或 <a href="/support">支持页面</a> 联系开发者，我们将在 7 个工作日内彻底删除。</li>
    </ul>
    <h2>5. 开发者身份与联系方式</h2>
    <p>本扩展由独立开发者 <strong>Li Minghao（李命好）</strong> 维护并开源（MIT 协议）。官网：<a href="${siteUrl}/">${siteUrl}/</a>；源代码仓库：<a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">${GITHUB_REPO_URL}</a>；问题反馈与隐私咨询：<a href="/support">${siteUrl}/support</a>。</p>
    <hr />
    <h2>Privacy Policy (English Version)</h2>
    <h3>1. Overview, Single Purpose &amp; Zero-Account Principle</h3>
    <p><strong>ClearNote (轻译 ClearNote)</strong> is a free, open-source browser extension providing real-time Chinese-English translation and English workplace grammar explanations. We do <strong>not</strong> require user accounts, and we do <strong>not</strong> collect, track, sell, or monetize your browsing history, credentials, or personal data.</p>
    <h3>2. Permissions &amp; How Text / Clipboard Data Are Handled</h3>
    <ul>
      <li><strong>User-Initiated Processing Only:</strong> Text is accessed solely when you type/paste into ClearNote, trigger inline lookup via text selection or double-copy, or enable the optional clipboard companion toggle in the extension UI.</li>
      <li><strong>Transient HTTPS Transmission (Zero Developer Logs):</strong> Selected or copied text is transmitted over HTTPS strictly to translation and grammar APIs (ClearNote's zero-log edge proxy <code>clearnote-service.moosemosse19.workers.dev</code>, <code>translate.googleapis.com</code>, <code>clients5.google.com</code>, <code>api.mymemory.translated.net</code>, and <code>api.languagetool.org</code>), or processed locally when Chrome 138+ on-device <code>Translator</code> API is available. ClearNote does not log or persist your translated messages on developer servers.</li>
      <li><strong>Local &amp; Session Storage:</strong> Preferences and up to 8 recent lookup items are stored exclusively on your device in <code>chrome.storage.local</code>; transient lookup cache lives in <code>chrome.storage.session</code> and clears automatically when the browser closes.</li>
      <li><strong>Optional Feature Survey:</strong> Only if you voluntarily submit the in-app feature request survey are your selected preferences and optional contact note sent to our Cloudflare KV store solely for product research. You may request deletion anytime via <a href="/support">${siteUrl}/support</a>.</li>
      <li><strong>Optional Problem Reports:</strong> Only if you voluntarily submit the support-page form do we store the problem text you wrote, the source product, the submit time, and an optional contact email. We do not automatically collect translated text, clipboard contents, or page contents.</li>
    </ul>
    <h3>3. Chrome Web Store Limited Use Disclosure</h3>
    <p>The use of information received from Chrome Extension APIs adheres strictly to the
      <a href="https://developer.chrome.com/docs/webstore/program-policies/limited-use" target="_blank" rel="noopener noreferrer">Chrome Web Store User Data Policy</a>,
      including the Limited Use requirements. User data is never sold or transferred to third parties outside approved single-purpose translation/grammar functionality, and is never used for advertising, creditworthiness, or lending purposes.
    </p>
    <h3>4. Policy Updates &amp; Contact</h3>
    <p>Material changes to this policy will be published on this page with an updated effective date. For privacy questions or data deletion requests, visit <a href="/support">${siteUrl}/support</a> or open an issue at <a href="https://github.com/moose-lab/clearnote-extension/issues" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
  `;

  return pageChrome({
    title: "隐私政策 (Privacy Policy) — 轻译 ClearNote (desk.minghao.si)",
    description:
      "轻译 ClearNote 浏览器插件隐私政策（非 clearnote.app 笔记软件）：零账号、不追踪浏览历史、逐项权限透明说明及 Chrome Web Store Limited Use 合规披露。",
    path: "/privacy",
    dateModified: "2027-01-01",
    robotsContent: robotsFor(requestUrl, env),
    siteUrl,
    bodyHtml
  });
}

export function renderTermsHtml(requestUrl, env = {}) {
  const siteUrl = getSiteUrl(env);
  const bodyHtml = `
    <h1>使用条款 (Terms of Use)</h1>
    <p class="meta">生效与最后更新日期 / Last Updated: 2026-12-16</p>
    <div class="notice" role="note"><strong>品牌消歧声明 / Disambiguation：</strong>
      轻译 ClearNote（官网 <a href="${siteUrl}/">desk.minghao.si</a>）是由 <a href="${AUTHOR_URL}" target="_blank" rel="noopener">Li Minghao（李命好）</a> 开发的免费开源浏览器翻译与语法纠错插件，<strong>不是 <code>clearnote.app</code> 笔记软件</strong>，与任何同名笔记/学习应用均无关联。<br />
      <em>ClearNote (desk.minghao.si) is an independent browser extension for Chinese-English workplace translation and grammar checking. It is NOT affiliated with the <code>clearnote.app</code> note-taking app.</em>
    </div>
    <h2>1. 服务性质与开源许可</h2>
    <p>「轻译 ClearNote」是一款免费、开源（<a href="https://github.com/moose-lab/clearnote-extension/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>）的浏览器翻译与英文语法辅助工具，官网地址为 <a href="${siteUrl}/">${siteUrl}/</a>。使用本扩展即表示您同意本使用条款。</p>
    <h2>2. 合理使用与第三方接口说明</h2>
    <ul>
      <li>本扩展提供的翻译与语法建议仅供日常办公沟通与学习参考，不构成法律、医疗、财务等专业领域的正式翻译担保。</li>
      <li>翻译与语法检查依赖第三方上游服务（如 Google Translate、LanguageTool、MyMemory）或浏览器端侧能力，受上游可用性与速率限制影响，按“现状（AS IS）”提供。</li>
      <li>请勿滥用免费边缘翻译接口进行自动化批量爬虫、压测或违法违规用途；服务端保留对异常高频请求进行限流（HTTP 429）的权利。</li>
    </ul>
    <h2>3. 知识产权与免责声明</h2>
    <p>本扩展源代码按 MIT 协议开源。在适用法律允许的最大范围内，开发者不对因使用或无法使用本扩展导致的任何间接损失承担责任。本扩展与 <code>clearnote.app</code> 笔记软件不存在任何隶属、授权或合作关系。</p>
    <hr />
    <h2>Terms of Use (English Summary)</h2>
    <p><strong>ClearNote (desk.minghao.si)</strong> is provided free of charge under the MIT License on an "AS IS" basis without warranties of any kind. Translation and grammar outputs are for workplace communication assistance only and rely in part on third-party APIs subject to rate limits. Automated abuse of the edge proxy is prohibited. ClearNote is independent and not affiliated with <code>clearnote.app</code>.</p>
  `;

  return pageChrome({
    title: "使用条款 (Terms of Use) — 轻译 ClearNote (desk.minghao.si)",
    description:
      "轻译 ClearNote 浏览器插件使用条款（MIT 开源许可、第三方翻译接口说明、合理使用边界与非 clearnote.app 消歧声明）。",
    path: "/terms",
    dateModified: "2026-12-16",
    robotsContent: robotsFor(requestUrl, env),
    siteUrl,
    bodyHtml
  });
}
