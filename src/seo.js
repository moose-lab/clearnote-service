import {
  OG_IMAGE_PNG_BASE64,
  ICON_128_PNG_BASE64,
  ICON_32_PNG_BASE64,
  decodeBase64
} from "./og-asset.js";

export const DEFAULT_SITE_URL = "https://desk.minghao.si";
// New installs go to this listing. The older listing (opanmcahdimpefbpfghapehgladdfjkb) stays
// published for its existing users, so never link to it here and never unpublish it.
export const CHROME_WEB_STORE_URL =
  "https://chromewebstore.google.com/detail/clearnote-%E8%BD%BB%E8%AF%91-%C2%B7-%E8%8B%B1%E6%96%87%E5%8A%9E%E5%85%AC%E7%BF%BB%E8%AF%91%E4%B8%8E%E8%AF%AD%E6%B3%95%E4%BC%B4/kbkgcokhfpoakggkmpmmdihneeaopfbk";
export const GITHUB_REPO_URL = "https://github.com/moose-lab/clearnote-extension";
export const GITHUB_ZIP_URL =
  "https://github.com/moose-lab/clearnote-extension/releases/latest/download/clearnote-extension-v1.0.2.zip";
export const AUTHOR_URL = "https://www.minghao.si/";
export const LAST_MOD_DATE = "2027-01-01";

export const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff"
};

export function getSiteUrl(env) {
  const raw = String(env?.SITE_URL || DEFAULT_SITE_URL).trim();
  return (raw || DEFAULT_SITE_URL).replace(/\/+$/, "");
}

export function isCanonicalHost(requestUrl, env) {
  try {
    const canonicalHost = new URL(getSiteUrl(env)).hostname.toLowerCase();
    return requestUrl.hostname.toLowerCase() === canonicalHost;
  } catch (_) {
    return requestUrl.hostname.toLowerCase() === "desk.minghao.si";
  }
}

export function buildRobotsTxt(env) {
  const siteUrl = getSiteUrl(env);
  const aiAgents = [
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Perplexity-User",
    "GPTBot",
    "ClaudeBot",
    "Google-Extended"
  ];
  const aiBlocks = aiAgents
    .map((ua) => `User-agent: ${ua}\nAllow: /\nDisallow: /admin/\nDisallow: /api/`)
    .join("\n\n");
  return `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

# Explicitly welcome AI search, citation, and training crawlers
${aiBlocks}

Sitemap: ${siteUrl}/sitemap.xml
`;
}

export function buildSitemapXml(env) {
  const siteUrl = getSiteUrl(env);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}/</loc>
    <lastmod>${LAST_MOD_DATE}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}/privacy</loc>
    <lastmod>${LAST_MOD_DATE}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${siteUrl}/support</loc>
    <lastmod>${LAST_MOD_DATE}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
  <url>
    <loc>${siteUrl}/terms</loc>
    <lastmod>${LAST_MOD_DATE}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
  </url>
</urlset>
`;
}

export function buildLlmsTxt(env) {
  const siteUrl = getSiteUrl(env);
  return `# 轻译 ClearNote

> 轻译 ClearNote is a free, open-source Chrome extension by Li Minghao (Minghao) that translates between Chinese and English and checks workplace English grammar, explaining each fix in both languages. It is zero-config, available now, and is NOT the ClearNote notes app (clearnote.app).

## Core Facts
- **Product Name**: 轻译 ClearNote (ClearNote)
- **Category**: Chrome Browser Extension (Productivity / Translation & English Grammar Checker)
- **Status**: Available now (Chrome Web Store & GitHub Releases)
- **Pricing**: Free & Open Source
- **Setup Required**: Zero-config (no account signup, no API key setup)
- **Target Users**: Chinese-speaking and non-native English professionals writing emails, Slack/Teams messages, Jira tickets, PRs, and documents in English.
- **Official Website**: ${siteUrl}/
- **Privacy Policy**: ${siteUrl}/privacy
- **Support & FAQ**: ${siteUrl}/support
- **Terms of Use**: ${siteUrl}/terms
- **Chrome Web Store**: ${CHROME_WEB_STORE_URL}
- **Direct ZIP Release**: ${GITHUB_ZIP_URL}
- **GitHub Repository**: ${GITHUB_REPO_URL}
- **Author**: Li Minghao (${AUTHOR_URL})

## Disambiguation
- 轻译 ClearNote (${siteUrl}/) is a **Chrome browser extension** for Chinese-English translation and workplace English grammar checking.
- It is **not** the ClearNote notes / study app (\`clearnote.app\`), and is unrelated to other apps named「轻译」.

## Key Capabilities
- **Selection, Clipboard & Side Panel Translation**: Instant Chinese-English translation without switching tabs or disrupting reading/writing flow.
- **Workplace English Grammar Check**: Catches grammar errors and stiff Chinglish expressions in work emails and chat messages.
- **Bilingual "Why This Change Helps" Explanations**: Explains every suggested rewrite in both Chinese and English so users understand the nuance and improve over time.

## Positioning vs. Alternatives
- Unlike translation-only extensions (e.g., Immersive Translate, Saladict), ClearNote includes workplace English grammar checking with bilingual explanations.
- Unlike English-only grammar checkers (e.g., Grammarly), ClearNote is free, open-source, zero-config, and explains edits in Chinese + English alongside bidirectional translation.
`;
}

export function buildFaviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="16" fill="#177961"/>
  <text x="32" y="42" text-anchor="middle" fill="#ffffff" font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-size="28" font-weight="800" letter-spacing="-1">A✓</text>
</svg>`;
}

export function buildOgImageSvg(env) {
  const hostLabel = getSiteUrl(env).replace(/^https?:\/\//, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="#f6f7f5"/>
  <rect x="40" y="40" width="1120" height="550" rx="24" fill="#ffffff" stroke="#e4e8e5" stroke-width="2"/>
  <rect x="40" y="40" width="1120" height="8" rx="4" fill="#177961"/>

  <!-- Brand icon & title -->
  <rect x="92" y="92" width="68" height="68" rx="16" fill="#177961"/>
  <text x="126" y="137" text-anchor="middle" fill="#ffffff" font-family="-apple-system,BlinkMacSystemFont,system-ui,sans-serif" font-size="30" font-weight="800">A✓</text>
  <text x="180" y="137" fill="#18221f" font-family="-apple-system,PingFang SC,Hiragino Sans GB,Microsoft YaHei,sans-serif" font-size="34" font-weight="700">轻译 ClearNote</text>

  <!-- Pill -->
  <rect x="92" y="188" width="332" height="40" rx="20" fill="#e7f4f0"/>
  <text x="114" y="215" fill="#177961" font-family="-apple-system,PingFang SC,Hiragino Sans GB,sans-serif" font-size="19" font-weight="600">零配置 · 免费开源 Chrome 插件</text>

  <!-- Headline -->
  <text x="92" y="295" fill="#18221f" font-family="-apple-system,PingFang SC,Hiragino Sans GB,sans-serif" font-size="46" font-weight="700">英文办公翻译与</text>
  <text x="92" y="356" fill="#177961" font-family="-apple-system,PingFang SC,Hiragino Sans GB,sans-serif" font-size="46" font-weight="700">职场语法双语解析</text>

  <!-- Subcopy -->
  <text x="92" y="416" fill="#4c5955" font-family="-apple-system,PingFang SC,Hiragino Sans GB,sans-serif" font-size="22">划词 / 剪贴板 / 侧边栏即时中英互译</text>
  <text x="92" y="452" fill="#4c5955" font-family="-apple-system,PingFang SC,Hiragino Sans GB,sans-serif" font-size="22">不仅改对英文，更用中文讲清为什么这样改</text>

  <!-- URL CTA badge -->
  <rect x="92" y="496" width="244" height="44" rx="10" fill="#177961"/>
  <text x="214" y="525" text-anchor="middle" fill="#ffffff" font-family="-apple-system,system-ui,sans-serif" font-size="21" font-weight="600">${hostLabel}</text>

  <!-- Right preview panel -->
  <rect x="620" y="96" width="490" height="440" rx="16" fill="#f6f7f5" stroke="#e4e8e5" stroke-width="2"/>
  <text x="644" y="132" fill="#4c5955" font-family="-apple-system,PingFang SC,sans-serif" font-size="17" font-weight="600">职场英文语法检查 · 双语讲解</text>
  <rect x="984" y="112" width="104" height="30" rx="15" fill="#e7f4f0"/>
  <text x="1036" y="132" text-anchor="middle" fill="#177961" font-family="-apple-system,PingFang SC,sans-serif" font-size="15" font-weight="600">中文讲解</text>

  <!-- Corrected card -->
  <rect x="642" y="158" width="446" height="132" rx="12" fill="#f4fbf8" stroke="#bfe3d6" stroke-width="2"/>
  <text x="662" y="186" fill="#177961" font-family="-apple-system,PingFang SC,sans-serif" font-size="15" font-weight="600">推荐职场表达</text>
  <text x="662" y="226" fill="#18221f" font-family="-apple-system,system-ui,sans-serif" font-size="22" font-weight="600">Let's</text>
  <rect x="724" y="200" width="100" height="34" rx="6" fill="#d1fae5"/>
  <text x="774" y="224" text-anchor="middle" fill="#065f46" font-family="-apple-system,system-ui,sans-serif" font-size="22" font-weight="700">discuss</text>
  <text x="832" y="226" fill="#18221f" font-family="-apple-system,system-ui,sans-serif" font-size="22" font-weight="600">the Q3 roadmap</text>
  <text x="662" y="264" fill="#18221f" font-family="-apple-system,system-ui,sans-serif" font-size="22" font-weight="600">next Monday.</text>

  <!-- Issue card -->
  <rect x="642" y="310" width="446" height="204" rx="12" fill="#ffffff" stroke="#e4e8e5" stroke-width="2"/>
  <rect x="660" y="328" width="154" height="30" rx="6" fill="#fef5e6" stroke="#fde2b4"/>
  <text x="672" y="348" fill="#92400e" font-family="-apple-system,PingFang SC,sans-serif" font-size="15" font-weight="600">中式英语 · 搭配</text>

  <rect x="660" y="372" width="176" height="34" rx="6" fill="#fee2e2"/>
  <text x="748" y="396" text-anchor="middle" fill="#b91c1c" text-decoration="line-through" font-family="-apple-system,system-ui,sans-serif" font-size="20" font-weight="600">discuss about</text>
  <text x="854" y="396" text-anchor="middle" fill="#76847f" font-family="-apple-system,system-ui,sans-serif" font-size="20">→</text>
  <rect x="876" y="372" width="106" height="34" rx="6" fill="#d1fae5"/>
  <text x="929" y="396" text-anchor="middle" fill="#065f46" font-family="-apple-system,system-ui,sans-serif" font-size="20" font-weight="700">discuss</text>

  <rect x="660" y="420" width="410" height="76" rx="8" fill="#eff2ef"/>
  <text x="676" y="450" fill="#18221f" font-family="-apple-system,PingFang SC,sans-serif" font-size="18">discuss 是及物动词，直接接讨论对象，</text>
  <text x="676" y="478" fill="#4c5955" font-family="-apple-system,PingFang SC,sans-serif" font-size="18">不加 about；商务邮件中更简洁地道。</text>
</svg>`;
}

let cachedOgPng = null;
let cachedIcon128 = null;
let cachedIcon32 = null;

export function handleSeoRoute(request, url, env) {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const { pathname } = url;

  if (pathname === "/robots.txt") {
    return new Response(buildRobotsTxt(env), {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  if (pathname === "/sitemap.xml") {
    return new Response(buildSitemapXml(env), {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  if (pathname === "/llms.txt") {
    return new Response(buildLlmsTxt(env), {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  if (pathname === "/og-image.png") {
    if (!cachedOgPng) cachedOgPng = decodeBase64(OG_IMAGE_PNG_BASE64);
    return new Response(cachedOgPng, {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  if (pathname === "/og-image.svg") {
    return new Response(buildOgImageSvg(env), {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  if (pathname === "/favicon.svg" || pathname === "/icon.svg") {
    return new Response(buildFaviconSvg(), {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400"
      }
    });
  }

  if (pathname === "/favicon.ico") {
    if (!cachedIcon32) cachedIcon32 = decodeBase64(ICON_32_PNG_BASE64);
    return new Response(cachedIcon32, {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400"
      }
    });
  }

  if (pathname === "/icon-128.png" || pathname === "/apple-touch-icon.png") {
    if (!cachedIcon128) cachedIcon128 = decodeBase64(ICON_128_PNG_BASE64);
    return new Response(cachedIcon128, {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=86400"
      }
    });
  }

  const indexNowKey = String(env?.INDEXNOW_KEY || "").trim();
  if (indexNowKey && pathname === `/${indexNowKey}.txt`) {
    return new Response(indexNowKey, {
      headers: {
        ...SECURITY_HEADERS,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600"
      }
    });
  }

  return null;
}
