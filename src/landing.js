import {
  CHROME_WEB_STORE_URL,
  GITHUB_REPO_URL,
  AUTHOR_URL,
  getSiteUrl,
  isCanonicalHost
} from "./seo.js";

function escapeAttr(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const FAQ_ITEMS = [
  {
    q: "轻译 ClearNote 需要自己申请或配置 API Key 吗？",
    a: "不需要。轻译 ClearNote 采用零配置设计，从 Chrome 应用商店安装后即可直接使用中英互译与职场英文语法检查，无需注册账号，也无需手动配置第三方 API Key。"
  },
  {
    q: "轻译 ClearNote 支持哪些翻译触发方式？",
    a: "支持三种高频办公触发方式：网页划词即时翻译、剪贴板内容快速翻译，以及 Chrome 原生侧边栏（Side Panel）持续对照翻译，避免在浏览器标签页之间反复切换。"
  },
  {
    q: "和 Grammarly 等传统英文语法插件相比，轻译 ClearNote 有什么不同？",
    a: "传统英文语法工具大多只提供纯英文修改提示，且常伴随付费墙。轻译 ClearNote 专为非母语英文办公人群设计，将中英互译与语法检查整合在同一个轻量插件中，并对每一处语法或表达修改提供中英双语的「为什么这样改更好」解释，帮助真正消除中式英语。"
  },
  {
    q: "可以在 Gmail、Slack、Teams、Notion 等网页办公软件中使用吗？",
    a: "可以。只要是在 Chrome 或基于 Chromium 的浏览器（如 Edge、Arc、Brave）中打开的网页应用，包括 Gmail、Outlook 网页版、Slack、Microsoft Teams、Jira、GitHub 与 Notion，都可以通过划词、剪贴板或侧边栏配合使用轻译 ClearNote。"
  },
  {
    q: "轻译 ClearNote 是免费和开源的吗？",
    a: "是的。轻译 ClearNote 完全免费使用，且完整源代码已在 GitHub（moose-lab/clearnote-extension）公开，方便开发者与重视透明度的职场用户审查代码或参与共建。"
  },
  {
    q: "如何在 Chrome 浏览器中安装轻译 ClearNote？",
    a: "点击本页的「添加到 Chrome」按钮进入 Chrome 网上应用店，点击「添加至 Chrome」即可完成安装；安装后固定插件图标或使用快捷键打开侧边栏即可开始使用。"
  },
  {
    q: "轻译 ClearNote 是 clearnote.app 笔记软件或其他同名「轻译」应用吗？",
    a: "不是。轻译 ClearNote 是由 Li Minghao（Minghao）开发的免费开源 Chrome 浏览器插件（官网 desk.minghao.si），专注于英文办公中英互译与职场语法双语纠错，现已可用；与笔记软件 clearnote.app 及其他同名「轻译」软件没有任何关联。"
  }
];

function buildJsonLd(siteUrl) {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "@id": `${siteUrl}/#software`,
        name: "轻译 ClearNote",
        alternateName: "ClearNote",
        applicationCategory: "BrowserApplication",
        applicationSubCategory: "Productivity",
        operatingSystem: "Chrome, Edge, Brave, Chromium",
        browserRequirements: "Requires Google Chrome or a Chromium-based browser",
        url: `${siteUrl}/`,
        downloadUrl: CHROME_WEB_STORE_URL,
        installUrl: CHROME_WEB_STORE_URL,
        sameAs: [CHROME_WEB_STORE_URL, GITHUB_REPO_URL],
        description:
          "面向非母语英文办公人群的零配置、免费开源 Chrome 浏览器插件（现已可用，非 clearnote.app 笔记软件）。支持划词、剪贴板与侧边栏中英互译，以及职场英文语法检查与中英双语修改原因解析。",
        inLanguage: ["zh-CN", "en"],
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock"
        },
        featureList: [
          "零配置即装即用，无需注册账号或申请 API Key",
          "网页划词、剪贴板与 Chrome 原生侧边栏中英互译",
          "职场英文语法检查与表达地道化建议",
          "每处修改均附带中英双语「为什么这样改更好」解析",
          "免费开源，源代码托管于 GitHub"
        ],
        author: {
          "@type": "Person",
          name: "Li Minghao",
          alternateName: ["Minghao", "Moose", "李命好"],
          url: AUTHOR_URL
        }
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        url: `${siteUrl}/`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a
          }
        }))
      }
    ]
  };
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}

export function renderLandingHtml(requestUrl, env = {}) {
  const siteUrl = getSiteUrl(env);
  const canonicalUrl = `${siteUrl}/`;
  const ogImageUrl = `${siteUrl}/og-image.png`;
  const canonical = isCanonicalHost(requestUrl, env);

  const robotsContent = canonical
    ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    : "noindex, follow";

  const gscVerification = String(env?.GSC_VERIFICATION || "").trim();
  const bingVerification = String(env?.BING_VERIFICATION || "").trim();
  const cfAnalyticsToken = String(env?.CF_ANALYTICS_TOKEN || "").trim();
  const ga4MeasurementId = String(env?.GA4_MEASUREMENT_ID || "").trim();

  const verificationMeta = [
    gscVerification
      ? `  <meta name="google-site-verification" content="${escapeAttr(gscVerification)}" />`
      : "",
    bingVerification
      ? `  <meta name="msvalidate.01" content="${escapeAttr(bingVerification)}" />`
      : ""
  ]
    .filter(Boolean)
    .join("\n");

  const analyticsScripts = canonical
    ? [
        cfAnalyticsToken
          ? `  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='${JSON.stringify({ token: cfAnalyticsToken })}'></script>`
          : "",
        ga4MeasurementId
          ? `  <script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${escapeAttr(ga4MeasurementId)}', { anonymize_ip: true });
  </script>`
          : ""
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const sharePitch = `推荐一个免费零配置的英文办公 Chrome 插件 ClearNote，看 Slack/邮件复制即译，写英文还能用中文讲清为什么中式英语不地道：${siteUrl}`;
  const shareTwitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    "推荐一个免费开源、零配置的英文办公 Chrome 插件 ClearNote（轻译）：划词/剪贴板/侧边栏即时中英互译 + 职场英文语法检查与中文原因解析"
  )}&url=${encodeURIComponent(canonicalUrl)}`;
  const shareLinkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    canonicalUrl
  )}`;

  const faqHtml = FAQ_ITEMS.map(
    (item) => `        <article class="faq-item">
          <h3>${item.q}</h3>
          <p>${item.a}</p>
        </article>`
  ).join("\n");

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />

  <!-- Primary SEO -->
  <title>轻译 ClearNote — 英文办公翻译与中式英语语法纠错 Chrome 插件</title>
  <meta
    name="description"
    content="专为非母语英文用户打造的免费 Chrome 插件：覆盖 Slack/Gmail/Teams 跨国办公、X (Twitter)/Reddit 海外社媒刷帖翻译，以及英文邮件与发帖实时红笔语法纠错与中文原理解析。免注册免 API Key，一键安装。"
  />
  <meta name="robots" content="${robotsContent}" />
  <link rel="canonical" href="${canonicalUrl}" />

  <!-- Open Graph (WeChat, Slack, Teams, LinkedIn, X fallback) -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="轻译 ClearNote" />
  <meta property="og:locale" content="zh_CN" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:title" content="轻译 ClearNote — 英文办公，读得懂，写得地道" />
  <meta
    property="og:description"
    content="免费开源的英文办公 Chrome 插件：Slack/Gmail/Teams 划词与剪贴板即时中英互译 + 英文邮件中式英语红笔纠错与中文原理解析，免注册无 API Key。"
  />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="轻译 ClearNote 纸上涂鸦风英文办公 Chrome 插件：中英互译与中式英语红笔批注解析" />

  <!-- Twitter / X Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="轻译 ClearNote — 英文办公，读得懂，写得地道" />
  <meta
    name="twitter:description"
    content="免费开源的英文办公 Chrome 插件：Slack/Gmail/Teams 复制即译 + 英文邮件中式英语红笔纠错与中文原理解析。"
  />
  <meta name="twitter:image" content="${ogImageUrl}" />
  <meta name="twitter:image:alt" content="轻译 ClearNote Chrome 插件预览" />

  <!-- Icons & Theme -->
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <meta name="theme-color" content="#F7F5EE" />
${verificationMeta ? `${verificationMeta}\n` : ""}
  <!-- Structured Data (SoftwareApplication + FAQPage) -->
  <script type="application/ld+json">${buildJsonLd(siteUrl)}</script>

  <style>
    :root {
      /* Unified with minghao.si Paper-Doodle Design System */
      --paper: #F7F5EE;
      --ink: #1C1C1C;
      --ink-muted: #4F4B44;
      --marker: #2A4BD7;
      --marker-dark: #16288A;
      --highlight: #FFE34D;
      --sticky: #FFF2A8;
      --stamp: #D7263D;
      --mint: #C9F0C2;
      --tape-yellow: rgba(255, 227, 77, 0.78);
      --tape-blue: rgba(191, 208, 255, 0.85);
      --grid-line: rgba(42, 75, 215, 0.05);
      --grid-size: 28px;
      --border-sketch: 2px solid var(--ink);
      --radius-sketch-a: 255px 15px 225px 15px / 15px 225px 15px 255px;
      --radius-sketch-b: 15px 225px 15px 255px / 255px 15px 225px 15px;
      --shadow-hard: 4px 4px 0 var(--ink);
      --shadow-hard-sm: 3px 3px 0 var(--ink);
      --shadow-paper: 3px 6px 0 rgba(28, 28, 28, 0.12);

      /* Semantic Aliases for Lower Sections */
      --bg-page: var(--paper);
      --bg-card: #FFFFFF;
      --bg-subtle: #ECE8DC;
      --border-light: #D6D1C4;
      --border-focus: var(--marker);
      --text-main: var(--ink);
      --text-secondary: var(--ink-muted);
      --text-muted: #6E695F;
      --brand: var(--marker);
      --brand-hover: var(--marker-dark);
      --brand-soft: #E8EEFF;
      --amber-soft: var(--sticky);
      --amber-border: #E5CE66;
      --amber-text: #7A5400;
      --diff-del-bg: #FDE4E7;
      --diff-del-text: var(--stamp);
      --diff-add-bg: var(--mint);
      --diff-add-text: #155724;
      --surface-corrected: #F3FBF1;
      --border-corrected: #9EDB94;
      --radius-md: 10px;
      --radius-lg: 14px;
      --shadow-xs: 2px 2px 0 rgba(28, 28, 28, 0.08);
      --shadow-sm: 3px 3px 0 rgba(28, 28, 28, 0.12);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; overflow-x: clip; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif;
      font-size: 15.5px;
      line-height: 1.72;
      color: var(--ink);
      background-color: var(--paper);
      background-image:
        linear-gradient(to right, var(--grid-line) 1px, transparent 1px),
        linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px);
      background-size: var(--grid-size) var(--grid-size);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      overflow-x: clip;
    }

    a { color: var(--marker); text-decoration: none; }
    a:hover { color: var(--marker-dark); }
    button, textarea { font-family: inherit; }

    .container {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      padding: 0 24px;
    }

    /* Sticky Header (Paper Desk Nav) */
    .site-header {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(247, 245, 238, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 2px solid var(--ink);
    }
    .header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 54px;
    }
    .brand-link {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--ink);
      font-weight: 800;
      font-size: 17px;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .brand-link img {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: 1.5px solid var(--ink);
      display: block;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .nav-links a {
      color: var(--ink-muted);
      font-size: 14.5px;
      font-weight: 600;
    }
    .nav-links a:hover { color: var(--marker); }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    /* Tactile Paper-Doodle Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: var(--radius-sketch-a);
      font-size: 14.5px;
      font-weight: 700;
      line-height: 1.3;
      cursor: pointer;
      border: 2px solid var(--ink);
      transition: transform 0.14s ease, box-shadow 0.14s ease, background-color 0.14s ease;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn-sm { padding: 7px 14px; font-size: 13.5px; box-shadow: 2px 2px 0 var(--ink); }
    .btn-lg { padding: 12px 22px; font-size: 15.5px; }
    .btn-primary {
      background: var(--marker);
      color: #FFFFFF;
      box-shadow: var(--shadow-hard);
    }
    .btn-primary:hover {
      background: var(--marker-dark);
      color: #FFFFFF;
      transform: translate(-1px, -1px);
      box-shadow: 5px 5px 0 var(--ink);
    }
    .btn-primary:active {
      transform: translate(2px, 2px);
      box-shadow: 2px 2px 0 var(--ink);
    }
    .btn-secondary {
      background: #FFFFFF;
      color: var(--ink);
      box-shadow: var(--shadow-hard-sm);
    }
    .btn-secondary:hover {
      background: var(--sticky);
      color: var(--ink);
      transform: translate(-1px, -1px);
    }
    .btn-ghost {
      background: #FFFFFF;
      color: var(--ink-muted);
      border-color: var(--ink);
      box-shadow: 2px 2px 0 var(--ink);
    }
    .btn-ghost:hover {
      background: var(--bg-subtle);
      color: var(--ink);
    }
    .btn:focus-visible, a:focus-visible, summary:focus-visible {
      outline: 2px solid var(--marker);
      outline-offset: 3px;
    }

    /* New York Editorial Paper-Doodle Hero (Full-Screen Above-the-Fold Fit) */
    .hero {
      padding: clamp(18px, 2.6vh, 32px) 0 clamp(18px, 2.6vh, 28px);
      position: relative;
      display: flex;
      align-items: center;
      min-height: calc(100svh - 54px);
    }
    .hero-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.14fr) minmax(0, 0.92fr);
      gap: clamp(24px, 3.2vw, 42px);
      align-items: center;
    }
    .hero-copy {
      text-align: left;
    }
    .eyebrow-stamp {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 4px 12px;
      background: #FFFFFF;
      border: 2px solid var(--ink);
      border-radius: var(--radius-sketch-b);
      box-shadow: 2px 2px 0 var(--ink);
      font-size: 12px;
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 10px;
    }
    .eyebrow-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--marker);
      display: inline-block;
    }
    .hero-kicker {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.04em;
      color: var(--marker);
      margin: 0 0 6px;
    }
    .hero h1 {
      margin: 0 0 14px;
      font-size: clamp(32px, 4.1vw, 48px);
      line-height: 1.13;
      letter-spacing: -0.03em;
      color: var(--ink);
      font-weight: 900;
    }
    .hl-swipe {
      position: relative;
      display: inline-block;
      background: linear-gradient(180deg, transparent 52%, var(--highlight) 52%, var(--highlight) 94%, transparent 94%);
      padding: 0 6px;
      color: var(--ink);
    }
    .hero-lead {
      margin: 0 0 18px;
      max-width: 560px;
      font-size: 15.5px;
      line-height: 1.65;
      color: var(--ink-muted);
    }
    .hero-lead strong {
      color: var(--ink);
      font-weight: 700;
    }
    .hero-cta-wrap {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 16px;
      margin-bottom: 10px;
    }
    .hero-cta-note {
      margin: 0 0 12px;
      font-size: 12px;
      line-height: 1.5;
      color: var(--ink-muted);
    }
    .hero-cta-note strong {
      color: var(--ink);
      font-weight: 700;
    }
    .cta-note {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 700;
      color: var(--marker);
    }
    .hero-try-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
      border-bottom: 2px dashed var(--ink);
      padding-bottom: 2px;
    }
    .hero-try-link:hover {
      color: var(--marker);
      border-bottom-color: var(--marker);
    }
    .kw-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 0 0 10px;
    }
    .kw-chip {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      font-size: 12px;
      font-weight: 600;
      color: var(--ink);
      background: #FFFFFF;
      border: 1.5px solid var(--ink);
      border-radius: 999px;
    }
    .trust-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
      font-size: 12.5px;
      color: var(--text-muted);
    }
    .trust-row a { color: var(--ink-muted); font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
    .trust-row a:hover { color: var(--marker); }

    .hero-scenes {
      list-style: none;
      margin: 0 0 16px;
      padding: 0;
      display: grid;
      gap: 7px;
      max-width: 560px;
    }
    .hero-scenes li {
      display: flex;
      align-items: baseline;
      gap: 9px;
      font-size: 14.5px;
      line-height: 1.52;
      color: var(--ink-muted);
    }
    .scene-tag {
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      padding: 1px 8px;
      font-size: 12px;
      font-weight: 800;
      color: var(--ink);
      background: #FFFFFF;
      border: 1.5px solid var(--ink);
      border-radius: 6px;
      box-shadow: 2px 2px 0 var(--ink);
    }
    .scene-tag.blue { background: #E8EEFF; color: var(--marker-dark); border-color: var(--marker); box-shadow: 2px 2px 0 var(--marker); }
    .scene-tag.mint { background: var(--mint); color: #155724; }
    .scene-tag.yellow { background: var(--sticky); color: var(--ink); }
    .hero-scenes strong { color: var(--ink); font-weight: 700; }

    /* Right Column: Dual Expanded Paper-Doodle Cards (Compact Above-the-Fold Fit) */
    .hero-stage {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-top: 8px;
    }
    .paper-card-wrap {
      position: relative;
    }
    .washi-tape {
      position: absolute;
      top: -10px;
      left: 50%;
      transform: translateX(-50%) rotate(-2deg);
      width: 84px;
      height: 18px;
      background: var(--tape-yellow);
      border: 1px solid rgba(28, 28, 28, 0.16);
      z-index: 3;
      pointer-events: none;
    }
    .washi-tape.blue {
      background: var(--tape-blue);
      transform: translateX(-50%) rotate(1.8deg);
    }
    .paper-card {
      position: relative;
      background: #FFFFFF;
      border: var(--border-sketch);
      border-radius: var(--radius-sketch-a);
      box-shadow: var(--shadow-hard);
      padding: 14px 16px 12px;
    }
    .paper-card.alt {
      border-radius: var(--radius-sketch-b);
    }
    .paper-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 7px;
      margin-bottom: 8px;
      border-bottom: 1.5px dashed var(--border-light);
    }
    .paper-meta {
      font-size: 12px;
      font-weight: 800;
      color: var(--ink);
    }
    .red-stamp {
      display: inline-flex;
      align-items: center;
      padding: 1px 7px;
      font-size: 11px;
      font-weight: 800;
      color: var(--stamp);
      border: 1.5px solid var(--stamp);
      border-radius: 5px;
      transform: rotate(-2.5deg);
      background: #FFF6F7;
    }
    .blue-stamp {
      display: inline-flex;
      align-items: center;
      padding: 1px 7px;
      font-size: 11px;
      font-weight: 800;
      color: var(--marker);
      border: 1.5px solid var(--marker);
      border-radius: 5px;
      transform: rotate(1.5deg);
      background: #E8EEFF;
    }
    .paper-lines {
      font-size: 14.5px;
      line-height: 1.75;
      color: var(--ink);
      background-image: repeating-linear-gradient(
        to bottom,
        transparent 0,
        transparent 25px,
        rgba(42, 75, 215, 0.11) 25px,
        rgba(42, 75, 215, 0.11) 26px
      );
      padding: 2px 2px 4px;
    }
    .pen-del {
      color: var(--stamp);
      text-decoration: line-through;
      text-decoration-thickness: 2px;
      background: #FDE4E7;
      padding: 1px 4px;
      border-radius: 4px;
      margin-right: 3px;
    }
    .pen-fix {
      color: #155724;
      background: var(--mint);
      border-bottom: 2px solid #2A7D3B;
      padding: 1px 5px;
      border-radius: 4px;
      font-weight: 700;
    }
    .hero-sticky {
      margin-top: 8px;
      background: var(--sticky);
      border: 1.5px solid var(--ink);
      border-radius: 4px 10px 4px 10px;
      box-shadow: var(--shadow-paper);
      padding: 7px 10px;
      font-size: 12.5px;
      line-height: 1.48;
      color: var(--ink);
    }
    .hero-sticky strong {
      color: var(--marker);
    }
    .hero-trans-note {
      margin-top: 8px;
      background: #E8EEFF;
      border: 1.5px solid var(--ink);
      border-radius: 10px 4px 10px 4px;
      box-shadow: var(--shadow-paper);
      padding: 7px 10px;
      font-size: 12.5px;
      line-height: 1.5;
      color: var(--ink);
      font-weight: 600;
    }
    .hero-trans-note .trans-arrow {
      color: var(--marker);
      font-weight: 800;
      margin-right: 4px;
    }

    @media (max-width: 900px) {
      .hero {
        min-height: auto;
        display: block;
        padding: 26px 0 24px;
      }
      .hero-grid {
        grid-template-columns: 1fr;
        gap: 24px;
      }
    }

    /* Collapsible 3-step ZIP guide */
    .zip-guide {
      max-width: 740px;
      margin: 0 auto;
      text-align: left;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xs);
    }
    .zip-guide summary {
      list-style: none;
      cursor: pointer;
      padding: 13px 18px;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .zip-guide summary::-webkit-details-marker { display: none; }
    .zip-guide summary::after {
      content: "展开查看 ▾";
      font-size: 12.5px;
      color: var(--brand);
      background: var(--brand-soft);
      padding: 3px 10px;
      border-radius: 999px;
      flex-shrink: 0;
    }
    .zip-guide[open] summary::after { content: "收起 ▴"; }
    .zip-steps {
      border-top: 1px solid var(--border-light);
      padding: 16px 18px 18px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
      gap: 12px;
    }
    .zip-step {
      background: var(--bg-page);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      font-size: 13.5px;
      color: var(--text-secondary);
    }
    .step-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--brand);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      margin-right: 6px;
    }
    .zip-step strong { color: var(--text-main); }
    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.9em;
      background: var(--bg-subtle);
      color: var(--text-main);
      padding: 2px 6px;
      border-radius: 6px;
    }

    /* Sections */
    .section {
      padding: 40px 0;
    }
    .section-head {
      margin-bottom: 22px;
    }
    .section-eyebrow {
      display: inline-block;
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--brand);
      margin-bottom: 6px;
    }
    .section h2 {
      margin: 0 0 8px;
      font-size: clamp(22px, 3vw, 28px);
      line-height: 1.3;
      letter-spacing: -0.02em;
      color: var(--text-main);
      font-weight: 700;
    }
    .section-desc {
      margin: 0;
      font-size: 15.5px;
      color: var(--text-secondary);
      max-width: 720px;
    }

    /* Interactive Playground */
    .playground-card {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: 16px;
      box-shadow: var(--shadow-sm);
      overflow: hidden;
    }
    .playground-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--border-light);
      background: var(--bg-card);
    }
    .mode-switcher {
      display: inline-flex;
      background: var(--bg-subtle);
      padding: 4px;
      border-radius: var(--radius-md);
      gap: 4px;
    }
    .mode-tab {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 14px;
      font-weight: 600;
      padding: 8px 14px;
      border-radius: 8px;
      cursor: pointer;
      transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
    }
    .mode-tab[aria-selected="true"] {
      background: var(--bg-card);
      color: var(--brand);
      box-shadow: var(--shadow-xs);
    }
    .lang-toggle {
      display: inline-flex;
      background: var(--bg-subtle);
      padding: 3px;
      border-radius: 999px;
      gap: 2px;
    }
    .lang-pill {
      border: none;
      background: transparent;
      color: var(--text-secondary);
      font-size: 12.5px;
      font-weight: 600;
      padding: 5px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .lang-pill.active {
      background: var(--bg-card);
      color: var(--brand);
      box-shadow: var(--shadow-xs);
    }

    .playground-body {
      padding: 20px;
    }
    .preset-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
    }
    .preset-label {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-muted);
      margin-right: 4px;
    }
    .preset-chip {
      border: 1px solid var(--border-light);
      background: var(--bg-page);
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 500;
      padding: 5px 11px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .preset-chip:hover {
      background: var(--bg-subtle);
      color: var(--text-main);
    }
    .preset-chip.active {
      background: var(--brand-soft);
      border-color: var(--border-corrected);
      color: var(--brand);
      font-weight: 600;
    }

    .input-shell {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
      overflow: hidden;
      margin-bottom: 16px;
    }
    .input-shell:focus-within {
      border-color: var(--border-focus);
      box-shadow: 0 0 0 3px rgba(23, 121, 97, 0.12);
    }
    .demo-textarea {
      width: 100%;
      min-height: 86px;
      border: none;
      resize: vertical;
      padding: 14px 16px;
      font-size: 15.5px;
      line-height: 1.65;
      color: var(--text-main);
      background: transparent;
      outline: none;
      display: block;
    }
    .input-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 14px;
      border-top: 1px solid var(--border-light);
      background: var(--bg-page);
      font-size: 13px;
      color: var(--text-muted);
    }

    /* Corrected surface & grammar diff (DESIGN.md) */
    .corrected-box {
      background: var(--surface-corrected);
      border: 1px solid var(--border-corrected);
      border-radius: var(--radius-lg);
      padding: 16px 18px;
      margin-bottom: 14px;
    }
    .corrected-label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: var(--brand);
      margin-bottom: 8px;
    }
    .corrected-sentence {
      font-size: 16.5px;
      line-height: 1.75;
      color: var(--text-main);
      margin: 0;
    }
    .span-wrong {
      display: inline;
      background: var(--diff-del-bg);
      color: var(--diff-del-text);
      text-decoration: line-through;
      padding: 2px 7px;
      border-radius: 6px;
      font-weight: 600;
    }
    .span-right {
      display: inline;
      background: var(--diff-add-bg);
      color: var(--diff-add-text);
      padding: 2px 7px;
      border-radius: 6px;
      font-weight: 600;
    }

    .issue-list {
      display: grid;
      gap: 12px;
    }
    .issue-card {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 14px 16px;
    }
    .issue-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 10px;
      font-size: 14.5px;
    }
    .amber-tag {
      display: inline-block;
      background: var(--amber-soft);
      border: 1px solid var(--amber-border);
      color: var(--amber-text);
      font-size: 12px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .arrow { color: var(--text-muted); font-weight: 600; }
    .issue-explain {
      background: var(--bg-subtle);
      border-radius: var(--radius-md);
      padding: 10px 13px;
      font-size: 14.5px;
      line-height: 1.68;
      color: var(--text-main);
    }

    /* Translate tab output */
    .translate-result {
      background: var(--surface-corrected);
      border: 1px solid var(--border-corrected);
      border-radius: var(--radius-lg);
      padding: 16px 18px;
    }
    .translate-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      color: var(--brand);
      font-weight: 600;
      margin-bottom: 8px;
    }
    .translate-output {
      font-size: 16px;
      line-height: 1.75;
      color: var(--text-main);
      margin: 0;
      white-space: pre-wrap;
    }

    .playground-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      background: var(--bg-page);
      border-top: 1px solid var(--border-light);
      font-size: 14px;
      color: var(--text-secondary);
    }

    /* Cards Grid */
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(265px, 1fr));
      gap: 16px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }
    .card {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 22px;
      box-shadow: var(--shadow-xs);
    }
    .card-kicker {
      display: inline-block;
      background: var(--brand-soft);
      color: var(--brand);
      font-size: 12px;
      font-weight: 600;
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 10px;
    }
    .card h3 {
      margin: 0 0 8px;
      font-size: 17.5px;
      line-height: 1.35;
      color: var(--text-main);
      font-weight: 700;
    }
    .card p {
      margin: 0;
      font-size: 14.5px;
      color: var(--text-secondary);
      line-height: 1.7;
    }

    /* Static Before/After examples */
    .example-box {
      background: var(--bg-page);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      margin: 12px 0 10px;
      font-size: 14px;
    }
    .example-meta {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    /* Comparison Table */
    .table-wrap {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      overflow-x: auto;
      box-shadow: var(--shadow-xs);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 600px;
      font-size: 14.5px;
    }
    th, td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid var(--border-light);
      vertical-align: top;
    }
    thead th {
      background: var(--bg-page);
      font-weight: 700;
      color: var(--text-main);
    }
    thead th.col-clearnote,
    tbody td.col-clearnote {
      background: var(--surface-corrected);
    }
    tbody tr:last-child td { border-bottom: none; }
    .check-yes { color: var(--brand); font-weight: 700; }
    .check-no { color: var(--text-muted); }

    /* Viral Share Toolkit */
    .share-card {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--shadow-xs);
    }
    .share-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 14px;
    }
    .share-top h3 {
      margin: 0;
      font-size: 18px;
      color: var(--text-main);
    }
    .share-quote {
      background: var(--bg-page);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 14px 16px;
      font-size: 14.5px;
      color: var(--text-secondary);
      margin-bottom: 14px;
      line-height: 1.7;
    }
    .share-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    /* Support entry below FAQ */
    .support-entry {
      margin-top: 22px;
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 20px 22px;
      box-shadow: var(--shadow-xs);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px 18px;
    }
    .support-entry h2 {
      margin: 0 0 4px;
      font-size: 18px;
      line-height: 1.4;
      color: var(--text-main);
      font-weight: 700;
    }
    .support-entry p {
      margin: 0;
      font-size: 14.5px;
      color: var(--text-secondary);
    }

    /* FAQ */
    .faq-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 14px;
    }
    .faq-item {
      background: var(--bg-card);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-lg);
      padding: 20px;
      box-shadow: var(--shadow-xs);
    }
    .faq-item h3 {
      margin: 0 0 8px;
      font-size: 16px;
      line-height: 1.45;
      color: var(--text-main);
    }
    .faq-item p {
      margin: 0;
      font-size: 14.5px;
      color: var(--text-secondary);
      line-height: 1.72;
    }

    /* Bottom CTA */
    .bottom-cta {
      background: var(--bg-card);
      border: 1px solid var(--border-corrected);
      border-radius: 18px;
      padding: 36px 24px;
      text-align: center;
      box-shadow: var(--shadow-xs);
    }
    .bottom-cta h2 {
      margin: 0 0 10px;
      font-size: clamp(22px, 3vw, 28px);
      color: var(--text-main);
    }
    .bottom-cta p {
      margin: 0 auto 22px;
      max-width: 580px;
      color: var(--text-secondary);
      font-size: 15.5px;
    }

    /* Footer */
    .site-footer {
      border-top: 1px solid var(--border-light);
      padding: 28px 0 44px;
      margin-top: 32px;
      font-size: 13.5px;
      color: var(--text-muted);
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .footer-links {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .footer-links a { color: var(--text-secondary); font-weight: 500; }
    .footer-links a:hover { color: var(--brand); }

    .hidden { display: none !important; }

    @media (max-width: 720px) {
      .container { padding: 0 16px; }
      .nav-links { display: none; }
      .header-actions [data-cta="github-nav"] { display: none; }
      .brand-link { font-size: 15.5px; gap: 8px; }
      .header-inner { gap: 10px; }
      .hero { padding: 24px 0 22px; }
      .section { padding: 28px 0; }
      .playground-top, .playground-body, .playground-footer { padding: 14px; }
      .btn-lg { width: 100%; }
    }
  </style>
${analyticsScripts ? `${analyticsScripts}\n` : ""}</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand-link" href="/">
        <img src="/icon-128.png" alt="轻译 ClearNote 图标" width="30" height="30" />
        <span>轻译 ClearNote</span>
      </a>
      <nav class="nav-links" aria-label="页面导航">
        <a href="#playground">在线体验</a>
        <a href="#features">核心功能</a>
        <a href="#comparison">工具对比</a>
        <a href="#faq">常见问题</a>
      </nav>
      <div class="header-actions">
        <a
          class="btn btn-ghost btn-sm"
          href="${GITHUB_REPO_URL}"
          target="_blank"
          rel="noopener noreferrer"
          data-cta="github-nav"
        >GitHub</a>
        <a
          class="btn btn-primary btn-sm"
          href="${CHROME_WEB_STORE_URL}"
          target="_blank"
          rel="noopener noreferrer"
          data-cta="cws-nav"
        >添加到 Chrome</a>
      </div>
    </div>
  </header>

  <main>
    <!-- Hero (New York Editorial Paper-Doodle Theme) -->
    <section class="hero">
      <div class="container hero-grid">
        <div class="hero-copy">
          <div class="eyebrow-stamp">
            <span class="eyebrow-dot" aria-hidden="true"></span>
            <span>Chrome 免费开源浏览器插件 · 现已可用 · 零配置免 API Key</span>
          </div>
          <p class="hero-kicker">英文办公 · 海外社媒 · 非母语英文写作伴侣</p>
          <h1>读英文不卡壳，<br />写英文<mark class="hl-swipe">够地道</mark>。</h1>

          <ul class="hero-scenes" aria-label="三大高频使用场景">
            <li>
              <span class="scene-tag blue">跨国办公</span>
              <span><strong>Slack、Gmail、Teams</strong> 英文消息与文档，划词或连按两次复制秒出中文。</span>
            </li>
            <li>
              <span class="scene-tag yellow">海外社媒</span>
              <span>刷 <strong>X (Twitter)、Reddit</strong> 英文长帖与评论区，侧边栏无缝伴读、顺手回帖不词穷。</span>
            </li>
            <li>
              <span class="scene-tag mint">英文写作</span>
              <span>专为<strong>非母语写作者</strong>实时标出中式英语与语法错误，并用中文讲清「为什么改」。</span>
            </li>
          </ul>

          <div class="hero-cta-wrap">
            <a
              class="btn btn-primary btn-lg"
              href="${CHROME_WEB_STORE_URL}"
              target="_blank"
              rel="noopener noreferrer"
              data-cta="cws-hero"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><line x1="21.17" y1="8" x2="12" y2="8"/><line x1="3.95" y1="6.06" x2="8.54" y2="14"/><line x1="10.88" y1="21.94" x2="15.46" y2="14"/></svg>
              <span>免费添加到 Chrome ↗</span>
            </a>
            <a class="hero-try-link" href="#playground" data-cta="try-demo-hero">↓ 现场试改一句</a>
          </div>
          <p class="hero-cta-note">
            点击将打开 <strong>Chrome 官方应用商店</strong> → 点「添加至 Chrome」确认即装好（遵循 Chrome 安全规范，绝无静默安装）。注：轻译 ClearNote 是浏览器插件，不是 clearnote.app 笔记软件。
          </p>

          <div class="kw-strip" aria-label="核心场景关键词">
            <span class="kw-chip">X / Reddit 英文翻译</span>
            <span class="kw-chip">Slack / Gmail 办公伴读</span>
            <span class="kw-chip">非母语英文语法纠错</span>
            <span class="kw-chip">中式英语润色</span>
          </div>

          <div class="trust-row">
            <span>✓ 免注册即装即用</span>
            <span>·</span>
            <span>✓ 零日志隐私优先</span>
            <span>·</span>
            <a
              href="${GITHUB_REPO_URL}"
              target="_blank"
              rel="noopener noreferrer"
              data-cta="github-hero"
            >GitHub 源码可审计 ↗</a>
          </div>
        </div>

        <div class="hero-stage" aria-label="语法红笔批注与英中即时互译双示例">
          <!-- Card 1: Grammar Red-Pen Proofreading (Always Expanded) -->
          <div class="paper-card-wrap">
            <div class="washi-tape" aria-hidden="true"></div>
            <div class="paper-card">
              <div class="paper-card-top">
                <span class="paper-meta">✍️ 写英文 · 邮件 / 发帖语法批注</span>
                <span class="red-stamp">红笔秒改 2 处</span>
              </div>
              <div class="paper-lines">
                Let's <span class="pen-del">discuss about</span><span class="pen-fix">discuss</span> this <span class="pen-del">on next Monday</span><span class="pen-fix">next Monday</span>.
              </div>
              <div class="hero-sticky">
                <strong>💡 简洁解释：</strong> <code>discuss</code> 直接接内容不加 <code>about</code>；<code>next Monday</code> 前不加 <code>on</code>。
              </div>
            </div>
          </div>

          <!-- Card 2: EN <-> ZH Stream Translation (Always Expanded) -->
          <div class="paper-card-wrap">
            <div class="washi-tape blue" aria-hidden="true"></div>
            <div class="paper-card alt">
              <div class="paper-card-top">
                <span class="paper-meta">⚡ 读英文 · 划词 / 复制即译</span>
                <span class="blue-stamp">X · Reddit · Slack</span>
              </div>
              <div class="paper-lines">
                “Shipped a quick fix today — turns out one tiny regex was freezing the whole tab.”
              </div>
              <div class="hero-trans-note">
                <span class="trans-arrow">→</span>「今天上线了个小修复——原来是一个很小的正则把整个标签页卡死了。」
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Live Interactive "Aha Moment" Playground -->
    <section id="playground" class="section" aria-label="在线交互体验">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">Live Demo · 零安装先体验</span>
          <h2>一分钟体验：职场英文纠错解析 &amp; 消息流实时翻译</h2>
          <p class="section-desc">直接点击下方典型职场例句或自由修改文本，体验 ClearNote 如何用中英双语讲清中式英语问题，并实时体验英文办公消息翻译。</p>
        </div>

        <div class="playground-card">
          <div class="playground-top">
            <div class="mode-switcher" role="tablist" aria-label="体验模式切换">
              <button
                type="button"
                class="mode-tab"
                id="tab-grammar"
                role="tab"
                aria-selected="true"
                aria-controls="panel-grammar"
              >英文语法纠错 + 为什么这样改</button>
              <button
                type="button"
                class="mode-tab"
                id="tab-translate"
                role="tab"
                aria-selected="false"
                aria-controls="panel-translate"
              >英文消息流实时译中文</button>
            </div>

            <div class="lang-toggle" id="explain-lang-toggle" aria-label="讲解语言切换">
              <button type="button" class="lang-pill active" data-lang="zh">中文讲解</button>
              <button type="button" class="lang-pill" data-lang="en">English</button>
            </div>
          </div>

          <!-- Tab 1: Grammar Check -->
          <div class="playground-body" id="panel-grammar" role="tabpanel" aria-labelledby="tab-grammar">
            <div class="preset-row" aria-label="职场例句预设">
              <span class="preset-label">高频职场例句：</span>
              <button type="button" class="preset-chip active" data-preset="0">discuss about</button>
              <button type="button" class="preset-chip" data-preset="1">look forward to hear</button>
              <button type="button" class="preset-chip" data-preset="2">revert back on next Monday</button>
              <button type="button" class="preset-chip" data-preset="3">if you are convenient</button>
            </div>

            <div class="input-shell">
              <label for="grammar-input" class="hidden">输入英文职场句子</label>
              <textarea
                id="grammar-input"
                class="demo-textarea"
                spellcheck="false"
                aria-label="输入需要检查的英文职场句子"
              >Let's discuss about the Q3 roadmap in tomorrow's meeting.</textarea>
              <div class="input-footer">
                <span id="grammar-status">已实时检测到 1 处中式英语/搭配优化建议</span>
                <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-grammar">重置当前例句</button>
              </div>
            </div>

            <div class="corrected-box">
              <div class="corrected-label">
                <span>推荐职场表达（可直接复制发送）</span>
                <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-corrected">复制改后句子</button>
              </div>
              <p class="corrected-sentence" id="corrected-output">
                Let's <span class="span-right">discuss</span> the Q3 roadmap in tomorrow's meeting.
              </p>
            </div>

            <div class="issue-list" id="issue-list">
              <div class="issue-card">
                <div class="issue-row">
                  <span class="amber-tag">中式英语 · 固定搭配</span>
                  <span class="span-wrong">discuss about</span>
                  <span class="arrow">→</span>
                  <span class="span-right">discuss</span>
                </div>
                <div class="issue-explain">
                  <strong>为什么这样改：</strong><code>discuss</code> 是及物动词，本身就包含“讨论关于……”的意思，后面直接接宾语即可，不需要再加 <code>about</code>。去掉多余介词后，在邮件和 Slack 中更地道精炼。
                </div>
              </div>
            </div>
          </div>

          <!-- Tab 2: Live Translate -->
          <div class="playground-body hidden" id="panel-translate" role="tabpanel" aria-labelledby="tab-translate">
            <div class="preset-row" aria-label="英文消息示例">
              <span class="preset-label">办公消息示例：</span>
              <button type="button" class="preset-chip active" data-tpreset="0">Slack 项目同步</button>
              <button type="button" class="preset-chip" data-tpreset="1">Gmail 客户跟进</button>
              <button type="button" class="preset-chip" data-tpreset="2">GitHub PR 评审</button>
            </div>

            <div class="input-shell">
              <label for="translate-input" class="hidden">输入英文消息进行实时翻译</label>
              <textarea
                id="translate-input"
                class="demo-textarea"
                aria-label="输入英文消息流文本"
              >Quick heads-up: the staging deployment is blocked by a flaky auth test. I'll loop you in once it's green so we can cut the release before EOD.</textarea>
              <div class="input-footer">
                <span>调用 ClearNote 同源边缘翻译接口（<code>/api/translate</code>）</span>
                <button type="button" class="btn btn-primary btn-sm" id="btn-run-translate">实时翻译体验</button>
              </div>
            </div>

            <div class="translate-result">
              <div class="translate-meta">
                <span>中文译文 · 侧边栏阅读模式</span>
                <span id="translate-provider">点击上方按钮体验实时翻译</span>
              </div>
              <p class="translate-output" id="translate-output">快速同步一下：预发环境部署目前被一个不稳定的鉴权测试阻塞了。测试通过后我会第一时间拉你进来，方便我们在今天下班前完成发版。</p>
            </div>
          </div>

          <div class="playground-footer">
            <span>在插件内支持任意网页划词、剪贴板监听与 Chrome 侧边栏常驻，零配置免费使用。</span>
            <a
              class="btn btn-primary btn-sm"
              href="${CHROME_WEB_STORE_URL}"
              target="_blank"
              rel="noopener noreferrer"
              data-cta="cws-demo"
            >安装 ClearNote 到 Chrome</a>
          </div>
        </div>
      </div>
    </section>

    <!-- H2 #1: Core Translation Modes -->
    <section id="features" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">Core Workflow · 顺手不打扰</span>
          <h2>划词、剪贴板与侧边栏：不打断思路的中英互译</h2>
          <p class="section-desc">不必在 DeepL、网页翻译和工作窗口之间反复切标签页。ClearNote 用三种克制的交互方式融入你原本的英文办公流。</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <span class="card-kicker">网页划词</span>
            <h3>网页划词即时翻译</h3>
            <p>阅读英文文档、Jira 工单或技术博客时，选中句子仅浮现克制的小型操作胶囊，点击后展示高可读中文译文，绝不自动弹出遮挡全文的大窗口。</p>
          </article>
          <article class="card">
            <span class="card-kicker">剪贴板伴读</span>
            <h3>剪贴板自动识别翻译</h3>
            <p>看 Slack、Teams、Outlook 消息流时，复制即可在侧边栏自动识别中英方向并呈现译文，无需反复粘贴，也不打断当前聊天窗口焦点。</p>
          </article>
          <article class="card">
            <span class="card-kicker">Side Panel</span>
            <h3>Chrome 原生侧边栏对照</h3>
            <p>依托 Chrome 原生 Side Panel 常驻浏览器右侧，一边看左侧英文原文或回复框，一边在右侧对照译文与英文语法修改建议，专注处理复杂邮件。</p>
          </article>
        </div>
      </div>
    </section>

    <!-- H2 #2: Workplace Grammar Check -->
    <section id="grammar" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">Bilingual Explanations · 告别中式英语</span>
          <h2>职场英文语法检查：不仅改对，更用双语讲清为什么</h2>
          <p class="section-desc">普通语法工具只给冷冰冰的红色下划线，而 ClearNote 会用大白话中文（并支持一键切换 English）讲清语感、搭配和商务礼仪差异。</p>
        </div>

        <div class="grid-2">
          <article class="card">
            <span class="amber-tag">中式英语 · 冗余表达</span>
            <div class="example-box">
              <div class="example-meta">邮件常见误区 → 推荐改写</div>
              <span class="span-wrong">please kindly revert back</span>
              <span class="arrow"> → </span>
              <span class="span-right">please get back to me</span>
            </div>
            <p><code>revert</code> 本身就有“回复/回到”含义，与 <code>back</code> 重复；在国际职场邮件中，<code>please get back to me</code> 或 <code>please let me know</code> 更自然礼貌。</p>
          </article>

          <article class="card">
            <span class="amber-tag">商务礼仪 · 主语习惯</span>
            <div class="example-box">
              <div class="example-meta">约会/约会议常见误区 → 推荐改写</div>
              <span class="span-wrong">if you are convenient</span>
              <span class="arrow"> → </span>
              <span class="span-right">if it's convenient for you</span>
            </div>
            <p>英文里 <code>convenient</code> 用来形容“时间、方式”而非“人”，主语应使用 <code>it</code>（指代安排或时间），这是中文母语者最容易忽略的高频表达点。</p>
          </article>
        </div>
      </div>
    </section>

    <!-- H2 #3: Workplace Scenarios -->
    <section id="scenarios" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">Workplace Scenarios · 全网页兼容</span>
          <h2>常见英文办公场景：Gmail、Slack、Teams 与文档协作</h2>
          <p class="section-desc">只要运行在 Chrome、Edge、Arc 或 Brave 等 Chromium 浏览器中，ClearNote 都能稳定陪伴你的高频跨国协作。</p>
        </div>

        <div class="grid-3">
          <article class="card">
            <h3>Gmail &amp; Outlook 英文邮件</h3>
            <p>发邮件前把草稿贴入侧边栏，一键排查时态、冠词、介词与生硬中式表达，对照中文解析确认语气得体后再发送。</p>
          </article>
          <article class="card">
            <h3>Slack &amp; Microsoft Teams</h3>
            <p>群聊消息刷屏时开启剪贴板伴读，复制英文长句立即在侧边栏读懂重点；回复前顺手润色，沟通更从容。</p>
          </article>
          <article class="card">
            <h3>GitHub、Jira 与 Notion</h3>
            <p>写 PR Description、Code Review 评论、PRD 文档或工单更新时，兼顾中英互查与英文表达地道化，减少来回澄清成本。</p>
          </article>
        </div>
      </div>
    </section>

    <!-- H2 #4: Comparison Table -->
    <section id="comparison" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">Comparison · 理性对比</span>
          <h2>为什么选择轻译 ClearNote？（对比传统翻译与语法插件）</h2>
          <p class="section-desc">不用同时装两三个臃肿插件，也不用为基本语法提示支付高昂月费。一张表看清 ClearNote 的定位差异。</p>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>核心维度</th>
                <th class="col-clearnote">轻译 ClearNote</th>
                <th>传统划词翻译插件</th>
                <th>传统英文语法工具（如 Grammarly）</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>零配置 / 免 API Key</strong></td>
                <td class="col-clearnote"><span class="check-yes">✓ 开箱即用，无需注册</span></td>
                <td>部分需自行申请 API Key</td>
                <td>通常需强制注册账号登录</td>
              </tr>
              <tr>
                <td><strong>划词 / 剪贴板 / 侧边栏中英互译</strong></td>
                <td class="col-clearnote"><span class="check-yes">✓ 三种办公模式一体化</span></td>
                <td>支持划词或网页翻译</td>
                <td><span class="check-no">✗ 不提供中英互译工作流</span></td>
              </tr>
              <tr>
                <td><strong>职场英文语法检查</strong></td>
                <td class="col-clearnote"><span class="check-yes">✓ 内置语法与地道表达检查</span></td>
                <td><span class="check-no">✗ 无语法纠错能力</span></td>
                <td>支持（进阶改写多需付费）</td>
              </tr>
              <tr>
                <td><strong>中英双语「为什么这样改」解析</strong></td>
                <td class="col-clearnote"><span class="check-yes">✓ 中文 / English 一键切换</span></td>
                <td><span class="check-no">✗ 不支持</span></td>
                <td><span class="check-no">✗ 仅纯英文提示</span></td>
              </tr>
              <tr>
                <td><strong>开源与费用</strong></td>
                <td class="col-clearnote"><span class="check-yes">✓ 免费 · GitHub 开源可审计</span></td>
                <td>部分闭源或含会员限制</td>
                <td>闭源，高阶功能订阅制付费</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style="margin-top:18px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <span style="font-size:14px; color:var(--text-secondary);">一个轻量扩展同时搞定「读英文」与「写英文」，30 秒即可开始使用。</span>
          <a
            class="btn btn-primary"
            href="${CHROME_WEB_STORE_URL}"
            target="_blank"
            rel="noopener noreferrer"
            data-cta="cws-compare"
          >Chrome 应用商店免费安装</a>
        </div>
      </div>
    </section>

    <!-- Viral Sharing & Referral Toolkit -->
    <section id="share" class="section" aria-label="分享给同事">
      <div class="container">
        <div class="share-card">
          <div class="share-top">
            <div>
              <span class="section-eyebrow" style="margin-bottom:2px;">Share with Teammates</span>
              <h3>分享给一起写英文的同事</h3>
            </div>
            <span class="pill-badge" style="margin:0;">好工具值得发到团队群</span>
          </div>
          <div class="share-quote" id="share-pitch-text">${sharePitch}</div>
          <div class="share-actions">
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-pitch" data-share="copy-pitch">复制推荐文案 + 链接</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-url" data-share="copy-url">复制直链（desk.minghao.si）</button>
            <a
              class="btn btn-ghost btn-sm"
              href="${shareTwitterUrl}"
              target="_blank"
              rel="noopener noreferrer"
              data-share="x"
            >分享到 X / Twitter</a>
            <a
              class="btn btn-ghost btn-sm"
              href="${shareLinkedInUrl}"
              target="_blank"
              rel="noopener noreferrer"
              data-share="linkedin"
            >分享到 LinkedIn</a>
          </div>
        </div>
      </div>
    </section>

    <!-- H2 #5: FAQ -->
    <section id="faq" class="section">
      <div class="container">
        <div class="section-head">
          <span class="section-eyebrow">FAQ</span>
          <h2>常见问题（FAQ）</h2>
          <p class="section-desc">关于安装方式、零配置体验、隐私与开源透明度的常见问题解答。</p>
        </div>

        <div class="faq-grid">
${faqHtml}
        </div>

        <aside class="support-entry" aria-label="使用问题反馈">
          <div>
            <h2>使用中遇到问题？告诉我们</h2>
            <p>只需写你遇到的问题。</p>
          </div>
          <a class="btn btn-secondary" href="/support?from=clearnote">去反馈问题</a>
        </aside>
      </div>
    </section>

    <!-- Bottom CTA Band -->
    <section class="section">
      <div class="container">
        <div class="bottom-cta">
          <h2>让每天的英文邮件、Slack 与文档更轻松</h2>
          <p>免费开源、零配置即装即用。现在就把轻译 ClearNote 添加到你的 Chrome 浏览器。</p>
          <div class="cta-group" style="margin-bottom:10px;">
            <a
              class="btn btn-primary btn-lg"
              href="${CHROME_WEB_STORE_URL}"
              target="_blank"
              rel="noopener noreferrer"
              data-cta="cws-footer"
            >免费添加到 Chrome ↗</a>
            <a
              class="btn btn-ghost btn-lg"
              href="${GITHUB_REPO_URL}"
              target="_blank"
              rel="noopener noreferrer"
              data-cta="github-footer"
            >查看 GitHub 源码</a>
          </div>
          <p style="margin:0;font-size:12.5px;color:var(--ink-muted);">将打开 Chrome 官方商店页 → 点击「添加至 Chrome」确认即可开启使用</p>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div>© 2026 轻译 ClearNote · Crafted by <a href="${AUTHOR_URL}" target="_blank" rel="noopener">Li Minghao</a></div>
      <div class="footer-links">
        <a href="/privacy">隐私权政策 (Privacy Policy)</a>
        <a href="/support">支持与 FAQ (Support)</a>
        <a href="/support?from=clearnote">支持与反馈</a>
        <a href="/terms">使用条款 (Terms)</a>
        <a href="${CHROME_WEB_STORE_URL}" target="_blank" rel="noopener noreferrer">Chrome 应用商店</a>
        <a href="${GITHUB_REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub 开源仓库</a>
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>
  </footer>

  <script>
    (function () {
      var SITE_URL = ${JSON.stringify(siteUrl)};
      var SHARE_PITCH = ${JSON.stringify(sharePitch)};

      // --- 1. Interactive Grammar Presets & Rules ---
      var GRAMMAR_PRESETS = [
        "Let's discuss about the Q3 roadmap in tomorrow's meeting.",
        "I look forward to hear your feedbacks on the proposal.",
        "Please kindly revert back on next Monday.",
        "Can we have a quick sync tomorrow if you are convenient?"
      ];

      var GRAMMAR_RULES = [
        {
          re: /\\bdiscuss\\s+about\\b/gi,
          replacement: "discuss",
          tagZh: "中式英语 · 固定搭配",
          tagEn: "Collocation · Chinglish",
          zh: "discuss 是及物动词，本身就包含“讨论关于……”的意思，后面直接接宾语即可，不需要再加 about。去掉多余介词后，在邮件和 Slack 中更地道精炼。",
          en: "'Discuss' is a transitive verb and takes a direct object without 'about'. Removing the redundant preposition makes your message concise and natural."
        },
        {
          re: /\\blook\\s+forward\\s+to\\s+hear\\b/gi,
          replacement: "look forward to hearing",
          tagZh: "语法搭配 · 动名词",
          tagEn: "Grammar · Gerund",
          zh: "look forward to 里的 to 是介词而不是不定式符号，后面需要接动名词（-ing 形式），所以要写成 look forward to hearing。",
          en: "In 'look forward to', 'to' is a preposition, so it must be followed by a gerund ('hearing') rather than the base verb 'hear'."
        },
        {
          re: /\\bfeedbacks\\b/gi,
          replacement: "feedback",
          tagZh: "可数名词误用",
          tagEn: "Uncountable Noun",
          zh: "feedback 在英文中是不可数名词，不能直接加 s 变复数；想表示多条意见时可以说 feedback 或 pieces of feedback。",
          en: "'Feedback' is an uncountable noun in English and does not take a plural '-s'. Use 'feedback' directly."
        },
        {
          re: /\\bplease\\s+kindly\\s+revert\\s+back\\b/gi,
          replacement: "please get back to me",
          tagZh: "商务礼仪 · 冗余表达",
          tagEn: "Workplace Tone · Redundancy",
          zh: "please 和 kindly 语义重叠，revert 与 back 也重复；国际职场邮件更常用简洁自然的 please get back to me 或 please let me know。",
          en: "'Please kindly' and 'revert back' are redundant. 'Please get back to me' is clear, polite, and idiomatic in global workplace emails."
        },
        {
          re: /\\bon\\s+next\\s+(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b/gi,
          replacement: "next $1",
          tagZh: "介词冗余 · 时间表达",
          tagEn: "Preposition · Time Phrase",
          zh: "在 next / last / this + 星期几 之前不需要加介词 on，直接说 next Monday 即可。",
          en: "Do not use 'on' before time expressions starting with 'next', 'last', or 'this'. Simply write 'next Monday'."
        },
        {
          re: /\\bif\\s+you\\s+are\\s+convenient\\b/gi,
          replacement: "if it's convenient for you",
          tagZh: "中式英语 · 主语习惯",
          tagEn: "Idiom · Subject Choice",
          zh: "convenient 在英文里用来形容“时间/安排是否方便”，主语通常用 it 而不是 you；说 if it's convenient for you 或 if that works for you 更地道。",
          en: "'Convenient' describes a time or arrangement rather than a person. Use 'if it's convenient for you' or 'if that works for you'."
        }
      ];

      var explainLang = "zh";
      var activePresetIdx = 0;

      var tabGrammar = document.getElementById("tab-grammar");
      var tabTranslate = document.getElementById("tab-translate");
      var panelGrammar = document.getElementById("panel-grammar");
      var panelTranslate = document.getElementById("panel-translate");
      var explainToggle = document.getElementById("explain-lang-toggle");
      var grammarInput = document.getElementById("grammar-input");
      var grammarStatus = document.getElementById("grammar-status");
      var correctedOutput = document.getElementById("corrected-output");
      var issueList = document.getElementById("issue-list");

      function escHtml(s) {
        return String(s || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function trackEvent(name, params) {
        if (typeof window.gtag === "function") {
          try { window.gtag("event", name, params || {}); } catch (_) {}
        }
      }

      function analyzeGrammar(text) {
        var matches = [];
        GRAMMAR_RULES.forEach(function (rule) {
          var scanRe = new RegExp(rule.re.source, "gi");
          var singleRe = new RegExp(rule.re.source, "i");
          var m;
          var guard = 0;
          while ((m = scanRe.exec(text)) !== null) {
            if (++guard > 50) break;
            var orig = m[0];
            if (!orig) {
              scanRe.lastIndex += 1;
              continue;
            }
            var repl = orig.replace(singleRe, rule.replacement);
            if (/^[A-Z]/.test(orig) && repl.length) {
              repl = repl.charAt(0).toUpperCase() + repl.slice(1);
            }
            matches.push({
              start: m.index,
              end: m.index + orig.length,
              orig: orig,
              repl: repl,
              rule: rule
            });
          }
        });
        matches.sort(function (a, b) { return a.start - b.start; });
        var nonOverlap = [];
        var cursor = 0;
        matches.forEach(function (item) {
          if (item.start >= cursor) {
            nonOverlap.push(item);
            cursor = item.end;
          }
        });
        return nonOverlap;
      }

      function renderGrammar() {
        var text = grammarInput.value || "";
        var findings = analyzeGrammar(text);

        if (!text.trim()) {
          grammarStatus.textContent = "输入英文句子或点击上方预设例句体验纠错";
          correctedOutput.textContent = "等待输入英文句子…";
          issueList.innerHTML = "";
          return;
        }

        if (!findings.length) {
          grammarStatus.textContent = "✓ 未发现常见中式英语或高频搭配问题（安装插件可检查完整语法与长段落）";
          correctedOutput.innerHTML = escHtml(text);
          issueList.innerHTML =
            '<div class="issue-card"><div class="issue-explain">' +
            (explainLang === "zh"
              ? "这句话表达自然清晰！安装 <strong>轻译 ClearNote Chrome 插件</strong> 后，可对任意长度英文邮件与消息进行完整语法与地道化检查。"
              : "Looks clean and natural! Install the <strong>ClearNote Chrome extension</strong> for full grammar & tone checks across any work email or chat.") +
            "</div></div>";
          return;
        }

        grammarStatus.textContent = "已实时检测到 " + findings.length + " 处中式英语/搭配优化建议";

        var htmlParts = [];
        var plainParts = [];
        var last = 0;
        findings.forEach(function (f) {
          htmlParts.push(escHtml(text.slice(last, f.start)));
          htmlParts.push('<span class="span-right">' + escHtml(f.repl) + "</span>");
          plainParts.push(text.slice(last, f.start));
          plainParts.push(f.repl);
          last = f.end;
        });
        htmlParts.push(escHtml(text.slice(last)));
        plainParts.push(text.slice(last));
        correctedOutput.innerHTML = htmlParts.join("");
        correctedOutput.dataset.plain = plainParts.join("");

        issueList.innerHTML = findings
          .map(function (f) {
            var tag = explainLang === "zh" ? f.rule.tagZh : f.rule.tagEn;
            var reason = explainLang === "zh" ? f.rule.zh : f.rule.en;
            var prefix = explainLang === "zh" ? "为什么这样改：" : "Why this helps: ";
            return (
              '<div class="issue-card">' +
              '<div class="issue-row">' +
              '<span class="amber-tag">' + escHtml(tag) + "</span>" +
              '<span class="span-wrong">' + escHtml(f.orig) + "</span>" +
              '<span class="arrow">→</span>' +
              '<span class="span-right">' + escHtml(f.repl) + "</span>" +
              "</div>" +
              '<div class="issue-explain"><strong>' + prefix + "</strong>" + escHtml(reason) + "</div>" +
              "</div>"
            );
          })
          .join("");
      }

      // Tab switcher
      function switchTab(mode) {
        var isGrammar = mode === "grammar";
        tabGrammar.setAttribute("aria-selected", String(isGrammar));
        tabTranslate.setAttribute("aria-selected", String(!isGrammar));
        panelGrammar.classList.toggle("hidden", !isGrammar);
        panelTranslate.classList.toggle("hidden", isGrammar);
        explainToggle.classList.toggle("hidden", !isGrammar);
        trackEvent("demo_interaction", { action: "switch_tab", tab: mode });
      }
      tabGrammar.addEventListener("click", function () { switchTab("grammar"); });
      tabTranslate.addEventListener("click", function () { switchTab("translate"); });

      // Language toggle
      explainToggle.querySelectorAll(".lang-pill").forEach(function (btn) {
        btn.addEventListener("click", function () {
          explainLang = btn.dataset.lang || "zh";
          explainToggle.querySelectorAll(".lang-pill").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          renderGrammar();
          trackEvent("demo_interaction", { action: "toggle_explain_lang", lang: explainLang });
        });
      });

      // Grammar presets
      document.querySelectorAll("[data-preset]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          activePresetIdx = Number(chip.dataset.preset || 0);
          document.querySelectorAll("[data-preset]").forEach(function (c) {
            c.classList.toggle("active", c === chip);
          });
          grammarInput.value = GRAMMAR_PRESETS[activePresetIdx] || GRAMMAR_PRESETS[0];
          renderGrammar();
          trackEvent("demo_interaction", { action: "select_grammar_preset", idx: activePresetIdx });
        });
      });

      document.getElementById("btn-reset-grammar").addEventListener("click", function () {
        grammarInput.value = GRAMMAR_PRESETS[activePresetIdx] || GRAMMAR_PRESETS[0];
        renderGrammar();
      });

      grammarInput.addEventListener("input", renderGrammar);
      renderGrammar();

      // Copy corrected sentence
      var btnCopyCorrected = document.getElementById("btn-copy-corrected");
      btnCopyCorrected.addEventListener("click", function () {
        var txt = correctedOutput.dataset.plain || correctedOutput.textContent || "";
        copyTextWithFeedback(txt, btnCopyCorrected, "复制改后句子");
      });

      // --- 2. Live Translate Tab ---
      var TRANSLATE_PRESETS = [
        {
          en: "Quick heads-up: the staging deployment is blocked by a flaky auth test. I'll loop you in once it's green so we can cut the release before EOD.",
          fallbackZh: "快速同步一下：预发环境部署目前被一个不稳定的鉴权测试阻塞了。测试通过后我会第一时间拉你进来，方便我们在今天下班前完成发版。"
        },
        {
          en: "Thanks for sharing the updated timeline. Could you clarify whether the security review is still on track for Thursday?",
          fallbackZh: "感谢分享更新后的排期。能否确认一下安全评审是否仍按计划在周四进行？"
        },
        {
          en: "Nit: let's extract this retry helper into a shared module to avoid duplicating timeout logic across workers.",
          fallbackZh: "小建议：可以把这个重试辅助函数抽离到公共模块中，避免在多个 Worker 里重复编写超时逻辑。"
        }
      ];
      var activeTPreset = 0;
      var translateInput = document.getElementById("translate-input");
      var translateOutput = document.getElementById("translate-output");
      var translateProvider = document.getElementById("translate-provider");
      var btnRunTranslate = document.getElementById("btn-run-translate");

      document.querySelectorAll("[data-tpreset]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          activeTPreset = Number(chip.dataset.tpreset || 0);
          document.querySelectorAll("[data-tpreset]").forEach(function (c) {
            c.classList.toggle("active", c === chip);
          });
          var item = TRANSLATE_PRESETS[activeTPreset] || TRANSLATE_PRESETS[0];
          translateInput.value = item.en;
          translateOutput.textContent = item.fallbackZh;
          translateProvider.textContent = "预设示例 · 点击「实时翻译体验」可调用实时接口";
        });
      });

      btnRunTranslate.addEventListener("click", function () {
        var text = (translateInput.value || "").trim();
        if (!text) return;
        btnRunTranslate.disabled = true;
        btnRunTranslate.textContent = "翻译中…";
        translateProvider.textContent = "正在请求 ClearNote 边缘翻译网关…";
        trackEvent("demo_interaction", { action: "run_live_translate" });

        fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-ClearNote-Client": "landing-demo" },
          body: JSON.stringify({ text: text, sourceLang: "auto", targetLang: "zh-CN" })
        })
          .then(function (r) { return r.json(); })
          .then(function (data) {
            if (data && data.ok && data.translatedText) {
              translateOutput.textContent = data.translatedText;
              translateProvider.textContent = "实时译文 · " + (data.provider || "clearnote-edge");
            } else {
              throw new Error("fallback");
            }
          })
          .catch(function () {
            var preset = TRANSLATE_PRESETS[activeTPreset];
            if (preset && text === preset.en) {
              translateOutput.textContent = preset.fallbackZh;
              translateProvider.textContent = "离线示例译文（安装插件支持多通道自动切换）";
            } else {
              translateProvider.textContent = "当前网络暂不可达，安装插件后支持多引擎自动容灾";
            }
          })
          .finally(function () {
            btnRunTranslate.disabled = false;
            btnRunTranslate.textContent = "实时翻译体验";
          });
      });

      // --- 3. Viral Share Copy Helpers ---
      function copyTextWithFeedback(text, btn, defaultLabel) {
        function done() {
          btn.textContent = "已复制 ✓";
          setTimeout(function () { btn.textContent = defaultLabel; }, 1800);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(function () {
            fallbackCopy(text);
            done();
          });
        } else {
          fallbackCopy(text);
          done();
        }
      }

      function fallbackCopy(text) {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(ta);
      }

      var btnCopyPitch = document.getElementById("btn-copy-pitch");
      btnCopyPitch.addEventListener("click", function () {
        copyTextWithFeedback(SHARE_PITCH, btnCopyPitch, "复制推荐文案 + 链接");
        trackEvent("share_click", { method: "copy_pitch" });
      });

      var btnCopyUrl = document.getElementById("btn-copy-url");
      btnCopyUrl.addEventListener("click", function () {
        copyTextWithFeedback(SITE_URL, btnCopyUrl, "复制直链（desk.minghao.si）");
        trackEvent("share_click", { method: "copy_url" });
      });

      // --- 4. CTA Analytics Hook ---
      document.querySelectorAll("[data-cta]").forEach(function (el) {
        el.addEventListener("click", function () {
          var cta = el.getAttribute("data-cta") || "";
          var eventName = cta.indexOf("github") === 0 ? "cta_github_click" : "cta_chrome_store_click";
          trackEvent(eventName, { location: cta });
        });
      });
    })();
  </script>
</body>
</html>`;
}
