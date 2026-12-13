import { renderLandingHtml } from "./landing.js";
import { handleSeoRoute, SECURITY_HEADERS } from "./seo.js";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-ClearNote-Client"
};

const MAX_TRANSLATE_CHARS = 6000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 90;
const ipRateBuckets = new Map();

function checkIpRateLimit(ip) {
  if (!ip) return true;
  const now = Date.now();
  if (ipRateBuckets.size > 2000) {
    for (const [k, v] of ipRateBuckets) {
      if (now - v.windowStart > RATE_WINDOW_MS) ipRateBuckets.delete(k);
    }
  }
  const entry = ipRateBuckets.get(ip);
  if (!entry || now - entry.windowStart > RATE_WINDOW_MS) {
    ipRateBuckets.set(ip, { windowStart: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= RATE_MAX_REQUESTS;
}

async function sha256Hex(input) {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function splitTextIntoChunks(text, maxChunkLen = 450) {
  if (text.length <= maxChunkLen) return [text];
  const chunks = [];
  const lines = text.split(/(\n+)/);
  let current = "";

  const pushSentenceSplit = (segment) => {
    const sentences = segment.match(/[^.!?。！？；;]+[.!?。！？；;\s]*/g) || [segment];
    for (const s of sentences) {
      if (!s) continue;
      if (s.length > maxChunkLen) {
        if (current) {
          chunks.push(current);
          current = "";
        }
        for (let i = 0; i < s.length; i += maxChunkLen) {
          chunks.push(s.slice(i, i + maxChunkLen));
        }
      } else if (current.length + s.length > maxChunkLen) {
        if (current) chunks.push(current);
        current = s;
      } else {
        current += s;
      }
    }
  };

  for (const part of lines) {
    if (!part) continue;
    if (part.length > maxChunkLen) {
      pushSentenceSplit(part);
    } else if (current.length + part.length > maxChunkLen) {
      if (current) chunks.push(current);
      current = part;
    } else {
      current += part;
    }
  }
  if (current) chunks.push(current);
  return chunks.filter((c) => c.length > 0);
}

async function fetchUpstreamWithTimeout(url, options = {}, timeoutMs = 4200) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function workerTranslateGoogleGtx(text, sourceLang, targetLang) {
  const sl = sourceLang || "auto";
  const isShortTerm = text.trim().split(/\s+/).length <= 2 && text.trim().length <= 28;
  const query = new URLSearchParams({ client: "gtx", sl, tl: targetLang, dt: "t" });
  const url = `https://translate.googleapis.com/translate_a/single?${query.toString()}${
    isShortTerm ? "&dt=bd" : ""
  }`;

  const chunks = splitTextIntoChunks(text, 3600);
  const translatedParts = [];
  const dictionary = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (!chunk.trim()) {
      translatedParts.push(chunk);
      continue;
    }
    const body = new URLSearchParams({ q: chunk }).toString();
    const res = await fetchUpstreamWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
      },
      body
    });
    if (!res.ok) throw new Error(`Edge GTX HTTP ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error("Unexpected Edge GTX payload");
    }
    const segText = data[0]
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
    translatedParts.push(segText);

    if (i === 0 && Array.isArray(data[1])) {
      for (const entry of data[1].slice(0, 3)) {
        const pos = entry[0];
        const terms = Array.isArray(entry[1]) ? entry[1].slice(0, 4) : [];
        if (pos && terms.length) dictionary.push({ pos, terms });
      }
    }
  }

  const translatedText = translatedParts.join("").trim();
  if (!translatedText) throw new Error("Empty Edge GTX translation");
  return { translatedText, dictionary, provider: "edge-google-gtx" };
}

async function workerTranslateGoogleClients5(text, sourceLang, targetLang) {
  const query = new URLSearchParams({
    client: "dict-chrome-ex",
    sl: sourceLang || "auto",
    tl: targetLang
  });
  const url = `https://clients5.google.com/translate_a/t?${query.toString()}`;
  const chunks = splitTextIntoChunks(text, 3600);
  const translatedParts = [];

  for (const chunk of chunks) {
    if (!chunk.trim()) {
      translatedParts.push(chunk);
      continue;
    }
    const body = new URLSearchParams({ q: chunk }).toString();
    const res = await fetchUpstreamWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
      },
      body
    });
    if (!res.ok) throw new Error(`Edge Clients5 HTTP ${res.status}`);
    const data = await res.json();
    let part = "";
    if (Array.isArray(data)) {
      part = data
        .map((item) => (typeof item === "string" ? item : Array.isArray(item) ? item[0] : ""))
        .join("");
    } else if (data && Array.isArray(data.sentences)) {
      part = data.sentences.map((s) => s.trans || "").join("");
    }
    translatedParts.push(part);
  }

  const translatedText = translatedParts.join("").trim();
  if (!translatedText) throw new Error("Empty Edge Clients5 translation");
  return { translatedText, dictionary: [], provider: "edge-google-chrome" };
}

async function workerTranslateMyMemory(text, sourceLang, targetLang) {
  const sl = sourceLang === "zh-CN" ? "zh-CN" : "en";
  const tl = targetLang === "zh-CN" ? "zh-CN" : "en";
  const chunks = splitTextIntoChunks(text, 440);
  const translatedParts = [];

  for (const chunk of chunks) {
    if (!chunk.trim()) {
      translatedParts.push(chunk);
      continue;
    }
    const params = new URLSearchParams({
      q: chunk,
      langpair: `${sl}|${tl}`,
      de: "support@clearnote.app"
    });
    const res = await fetchUpstreamWithTimeout(
      `https://api.mymemory.translated.net/get?${params.toString()}`,
      {},
      4800
    );
    if (!res.ok) throw new Error(`Edge MyMemory HTTP ${res.status}`);
    const data = await res.json();
    const status = Number(data?.responseStatus || 200);
    const matchText = String(data?.responseData?.translatedText || "");
    if (status === 429 || /MYMEMORY WARNING/i.test(matchText)) {
      throw new Error("Edge MyMemory HTTP 429");
    }
    if (!matchText.trim()) throw new Error("Empty Edge MyMemory result");
    translatedParts.push(matchText);
  }

  return {
    translatedText: translatedParts.join("").trim(),
    dictionary: [],
    provider: "edge-mymemory"
  };
}

const PRIVACY_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy · 轻译 ClearNote Chrome Extension</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif;
      background: #f6f7f5;
      color: #18221f;
      line-height: 1.78;
      padding: 40px 20px 80px;
      margin: 0;
    }
    .card {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e3e8e5;
      border-radius: 18px;
      padding: 36px 40px;
    }
    h1 { font-size: 26px; margin-top: 0; color: #125e4b; }
    h2 { font-size: 18px; margin-top: 26px; color: #18221f; }
    p, li { font-size: 15px; color: #374151; }
    hr { border: none; border-top: 1px solid #e5e7eb; margin: 36px 0; }
    .meta { color: #6b7280; font-size: 13.5px; }
    a { color: #177961; text-decoration: none; }
  </style>
</head>
<body>
  <main class="card">
    <p style="margin-bottom:16px;"><a href="/">← 返回轻译 ClearNote 首页</a></p>
    <h1>轻译 ClearNote 隐私政策 (Privacy Policy)</h1>
    <p class="meta">生效与最后更新日期 / Last Updated: 2026-11-23</p>

    <h2>1. 数据处理原则</h2>
    <p>
      「轻译 ClearNote」（以下简称“本扩展”）是一款面向日常英文办公的浏览器翻译与语法纠错工具。我们坚持<strong>数据最小化与本地优先</strong>原则：本扩展无需注册账号，不会收集、存储或出售您的个人身份信息、账号密码或网页浏览历史记录。
    </p>

    <h2>2. 剪贴板与输入文本的使用说明</h2>
    <ul>
      <li>仅当您主动在插件文本框中输入/粘贴文字、在网页中选中文本唤起翻译卡片、或开启「自动读取剪贴板翻译」功能时，本扩展才会读取相应的待翻译或待检查文本。</li>
      <li>上述文本仅用于通过 HTTPS 实时发送至机器翻译服务（ClearNote 无日志边缘翻译网关 / Google Translate / MyMemory）或语法检查服务（LanguageTool API）以返回翻译与语法解析结果，我们的服务器不会记录或持久化存储您的日常翻译文本。</li>
      <li>最近查看的少量翻译记录与界面习惯设置仅保存在您浏览器本地存储（<code>chrome.storage.local</code>）中，您可随时一键清空或关闭相关开关。</li>
    </ul>

    <h2>3. 自愿参与的产品需求调研问卷</h2>
    <p>
      仅当您主动在插件内点击并提交「AI 进阶功能需求征集」投票时，您所勾选的功能偏好及自愿填写的备注/联系邮箱才会加密传输至本服务，仅用于统计功能需求优先级与发送内测通知，绝不向任何第三方出售或共享。
    </p>

    <hr />

    <h1>Privacy Policy (English Version)</h1>
    <h2>1. Overview &amp; Single Purpose</h2>
    <p>
      <strong>ClearNote</strong> is a Chrome extension providing real-time Chinese-English translation and English grammar/expression explanations for workplace communication. We do <strong>not</strong> require user accounts, and we do <strong>not</strong> collect, track, sell, or monetize your browsing history, credentials, or personal data.
    </p>

    <h2>2. How Text &amp; Clipboard Data Are Handled</h2>
    <ul>
      <li><strong>User-Initiated Processing Only:</strong> Text is accessed solely when you type/paste into ClearNote, trigger inline lookup via text selection or double-copy, or enable the optional clipboard companion toggle in the extension UI.</li>
      <li><strong>Transient Transmission:</strong> Selected or copied text is transmitted over HTTPS strictly to translation and grammar APIs (including ClearNote's zero-log edge proxy <code>clearnote-service.moosemosse19.workers.dev</code>, <code>translate.googleapis.com</code>, <code>clients5.google.com</code>, <code>api.mymemory.translated.net</code>, and <code>api.languagetool.org</code>) to return immediate translation and grammar feedback. ClearNote does not log or persist your translated messages on developer servers.</li>
      <li><strong>Local Storage:</strong> User preferences and up to 8 recent lookup items are stored exclusively on your device via <code>chrome.storage.local</code> and can be cleared at any time.</li>
      <li><strong>Optional Feature Survey:</strong> Only if you voluntarily submit the in-app feature request survey are your selected preferences and optional contact note sent to our service solely for product research.</li>
    </ul>

    <h2>3. Chrome Web Store Limited Use Disclosure</h2>
    <p>
      The use of information received from Chrome Extension APIs adheres strictly to the Chrome Web Store User Data Policy, including the Limited Use requirements. User data is never sold or used for advertising, creditworthiness, or unrelated purposes.
    </p>
  </main>
</body>
</html>`;

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cleanArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.slice(0, 10).map((x) => String(x || "").slice(0, 120));
}

const EDGE_CACHE_VERSION = "v7";

function computeWeakEtag(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `W/"${EDGE_CACHE_VERSION}-${(hash >>> 0).toString(36)}-${str.length}"`;
}

async function serveEdgeCached(request, ctx, cacheKeyPath, cacheControl, buildBody) {
  const isHead = request.method === "HEAD";
  const edgeCache = typeof caches !== "undefined" ? caches.default : null;
  const cacheReq = new Request(
    `https://cache.clearnote.internal/${EDGE_CACHE_VERSION}${cacheKeyPath}`,
    { method: "GET" }
  );

  if (edgeCache) {
    const cached = await edgeCache.match(cacheReq);
    if (cached) {
      const etag = cached.headers.get("ETag");
      const ifNoneMatch = request.headers.get("If-None-Match");
      const hitHeaders = new Headers(cached.headers);
      hitHeaders.set("X-Edge-Cache", "HIT");
      if (etag && ifNoneMatch && ifNoneMatch === etag) {
        return new Response(null, { status: 304, headers: hitHeaders });
      }
      return new Response(isHead ? null : cached.body, {
        status: cached.status,
        headers: hitHeaders
      });
    }
  }

  const built = buildBody();
  if (!built) return null;

  const headers = new Headers(built.headers || {});
  headers.set("Cache-Control", cacheControl);
  headers.set("Vary", "Accept-Encoding");
  if (!headers.has("ETag") && typeof built.body === "string") {
    headers.set("ETag", computeWeakEtag(built.body));
  }

  const ifNoneMatch = request.headers.get("If-None-Match");
  const etag = headers.get("ETag");

  if (edgeCache) {
    const cacheHeaders = new Headers(headers);
    const toStore = new Response(built.body, { status: built.status || 200, headers: cacheHeaders });
    ctx?.waitUntil?.(edgeCache.put(cacheReq, toStore));
  }

  headers.set("X-Edge-Cache", "MISS");
  if (etag && ifNoneMatch && ifNoneMatch === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(isHead ? null : built.body, {
    status: built.status || 200,
    headers
  });
}

function minifyHtmlLight(html) {
  return html
    .replace(/<style>([\s\S]*?)<\/style>/g, (_, css) => {
      const compact = css
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s*([{}:;,>])\s*/g, "$1")
        .replace(/\s+/g, " ")
        .trim();
      return `<style>${compact}</style>`;
    })
    .replace(/>\n[ \t]+</g, "><");
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method === "POST" && pathname === "/api/translate") {
      const clientIp = request.headers.get("CF-Connecting-IP") || "";
      if (!checkIpRateLimit(clientIp)) {
        return Response.json(
          { ok: false, code: "RATE_LIMITED", error: "Rate limit exceeded" },
          {
            status: 429,
            headers: { ...CORS_HEADERS, "Retry-After": "10" }
          }
        );
      }

      let body;
      try {
        const raw = await request.text();
        if (raw.length > MAX_TRANSLATE_CHARS * 4 + 512) {
          return Response.json(
            { ok: false, code: "PAYLOAD_TOO_LARGE", error: "Text too long" },
            { status: 413, headers: CORS_HEADERS }
          );
        }
        body = JSON.parse(raw || "{}");
      } catch (_) {
        return Response.json(
          { ok: false, code: "BAD_REQUEST", error: "Invalid JSON" },
          { status: 400, headers: CORS_HEADERS }
        );
      }

      const text = String(body.text || "").trim();
      if (!text) {
        return Response.json(
          { ok: true, translatedText: "", dictionary: [], provider: "edge-empty" },
          { headers: CORS_HEADERS }
        );
      }
      if (text.length > MAX_TRANSLATE_CHARS) {
        return Response.json(
          { ok: false, code: "PAYLOAD_TOO_LARGE", error: "Text exceeds max length" },
          { status: 413, headers: CORS_HEADERS }
        );
      }

      const allowedSource = new Set(["auto", "en", "zh-CN"]);
      const allowedTarget = new Set(["en", "zh-CN"]);
      const sourceLang = allowedSource.has(body.sourceLang) ? body.sourceLang : "auto";
      const targetLang = allowedTarget.has(body.targetLang) ? body.targetLang : "zh-CN";

      let cacheReq = null;
      const edgeCache = typeof caches !== "undefined" ? caches.default : null;
      if (edgeCache && text.length <= 1600) {
        const digest = await sha256Hex(`${sourceLang}->${targetLang}::${text}`);
        cacheReq = new Request(`https://cache.clearnote.internal/v1/translate/${digest}`, {
          method: "GET"
        });
        const cachedRes = await edgeCache.match(cacheReq);
        if (cachedRes) {
          const hitHeaders = new Headers(cachedRes.headers);
          for (const [k, v] of Object.entries(CORS_HEADERS)) hitHeaders.set(k, v);
          hitHeaders.set("X-ClearNote-Cache", "HIT");
          return new Response(cachedRes.body, { status: 200, headers: hitHeaders });
        }
      }

      const upstreams = [
        () => workerTranslateGoogleGtx(text, sourceLang, targetLang),
        () => workerTranslateGoogleClients5(text, sourceLang, targetLang),
        () => workerTranslateMyMemory(text, sourceLang, targetLang)
      ];

      const errors = [];
      for (const runUpstream of upstreams) {
        try {
          const res = await runUpstream();
          const payload = {
            ok: true,
            translatedText: res.translatedText,
            dictionary: res.dictionary || [],
            provider: res.provider
          };
          const jsonText = JSON.stringify(payload);
          if (edgeCache && cacheReq) {
            const toCache = new Response(jsonText, {
              status: 200,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "public, max-age=86400"
              }
            });
            ctx?.waitUntil?.(edgeCache.put(cacheReq, toCache));
          }
          return new Response(jsonText, {
            status: 200,
            headers: {
              ...CORS_HEADERS,
              "Content-Type": "application/json; charset=utf-8",
              "X-ClearNote-Cache": "MISS"
            }
          });
        } catch (err) {
          errors.push(err?.message || "upstream_failed");
        }
      }

      const joined = errors.join("; ");
      const is429 = /429/.test(joined);
      return Response.json(
        {
          ok: false,
          code: is429 ? "RATE_LIMITED" : "UPSTREAM_UNAVAILABLE",
          error: joined || "Translation upstream unavailable"
        },
        { status: is429 ? 429 : 502, headers: CORS_HEADERS }
      );
    }

    if ((request.method === "GET" || request.method === "HEAD") && pathname === "/") {
      const hostBucket = url.hostname.toLowerCase();
      const envSig = [
        env?.SITE_URL || "",
        env?.GSC_VERIFICATION || "",
        env?.BING_VERIFICATION || "",
        env?.CF_ANALYTICS_TOKEN || "",
        env?.GA4_MEASUREMENT_ID || ""
      ].join("|");
      const cacheKeyPath = `/landing/${encodeURIComponent(hostBucket)}/${computeWeakEtag(envSig).replace(/[^a-zA-Z0-9_-]/g, "")}`;
      return await serveEdgeCached(
        request,
        ctx,
        cacheKeyPath,
        "public, max-age=300, s-maxage=86400, stale-while-revalidate=604800",
        () => ({
          status: 200,
          body: minifyHtmlLight(renderLandingHtml(url, env)),
          headers: {
            ...SECURITY_HEADERS,
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
            "Content-Type": "text/html; charset=utf-8"
          }
        })
      );
    }

    const seoResponse = handleSeoRoute(request, url, env);
    if (seoResponse) {
      const edgeCache = typeof caches !== "undefined" ? caches.default : null;
      if (edgeCache && request.method === "GET" && seoResponse.status === 200) {
        const assetCacheReq = new Request(
          `https://cache.clearnote.internal/${EDGE_CACHE_VERSION}/seo${pathname}`,
          { method: "GET" }
        );
        const cachedAsset = await edgeCache.match(assetCacheReq);
        if (cachedAsset) {
          const hitHeaders = new Headers(cachedAsset.headers);
          hitHeaders.set("X-Edge-Cache", "HIT");
          return new Response(cachedAsset.body, { status: 200, headers: hitHeaders });
        }
        const assetHeaders = new Headers(seoResponse.headers);
        assetHeaders.set(
          "Cache-Control",
          "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000"
        );
        assetHeaders.set("Vary", "Accept-Encoding");
        const buf = await seoResponse.arrayBuffer();
        ctx?.waitUntil?.(
          edgeCache.put(
            assetCacheReq,
            new Response(buf, { status: 200, headers: new Headers(assetHeaders) })
          )
        );
        assetHeaders.set("X-Edge-Cache", "MISS");
        return new Response(buf, { status: 200, headers: assetHeaders });
      }
      return seoResponse;
    }

    if (
      (request.method === "GET" || request.method === "HEAD") &&
      (pathname === "/privacy" || pathname === "/privacy/" || pathname === "/privacy-policy.html")
    ) {
      return await serveEdgeCached(
        request,
        ctx,
        "/privacy",
        "public, max-age=600, s-maxage=86400, stale-while-revalidate=604800",
        () => ({
          status: 200,
          body: minifyHtmlLight(PRIVACY_HTML),
          headers: {
            ...SECURITY_HEADERS,
            "Referrer-Policy": "strict-origin-when-cross-origin",
            "Content-Type": "text/html; charset=utf-8"
          }
        })
      );
    }

    if (request.method === "GET" && pathname === "/health") {
      return Response.json({ ok: true, service: "clearnote-service" }, { headers: CORS_HEADERS });
    }

    if (request.method === "POST" && pathname === "/api/survey") {
      try {
        const raw = await request.text();
        if (raw.length > 4096) {
          return Response.json(
            { ok: false, error: "Payload too large" },
            { status: 413, headers: CORS_HEADERS }
          );
        }
        const body = JSON.parse(raw || "{}");
        const now = new Date().toISOString();
        const record = {
          id: crypto.randomUUID(),
          scenes: cleanArray(body.scenes),
          desiredFeatures: cleanArray(body.desiredFeatures),
          preferredPlan: String(body.preferredPlan || "").slice(0, 120),
          noteOrContact: String(body.noteOrContact || "").slice(0, 500),
          submittedAt: now,
          country: request.cf?.country || ""
        };

        if (env.SURVEY_KV) {
          const key = `survey:${now}:${record.id.slice(0, 8)}`;
          await env.SURVEY_KV.put(key, JSON.stringify(record));
        }

        return Response.json({ ok: true, id: record.id }, { headers: CORS_HEADERS });
      } catch (err) {
        return Response.json(
          { ok: false, error: "Invalid JSON" },
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    if (request.method === "GET" && pathname === "/admin/surveys") {
      const providedKey = url.searchParams.get("key") || "";
      if (!env.ADMIN_KEY || providedKey !== env.ADMIN_KEY) {
        return new Response("Unauthorized", { status: 401 });
      }

      const items = [];
      if (env.SURVEY_KV) {
        const list = await env.SURVEY_KV.list({ prefix: "survey:", limit: 500 });
        for (const k of list.keys) {
          const val = await env.SURVEY_KV.get(k.name, "json");
          if (val) items.push(val);
        }
      }
      items.sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));

      if (url.searchParams.get("format") === "json") {
        return Response.json({ total: items.length, items });
      }

      const rowsHtml = items.length
        ? items
            .map(
              (it) => `<tr>
                <td>${escapeHtml(it.submittedAt?.slice(0, 19).replace("T", " "))}</td>
                <td>${escapeHtml((it.scenes || []).join("、"))}</td>
                <td>${escapeHtml((it.desiredFeatures || []).join("、"))}</td>
                <td>${escapeHtml(it.preferredPlan)}</td>
                <td>${escapeHtml(it.noteOrContact)}</td>
              </tr>`
            )
            .join("")
        : `<tr><td colspan="5" style="text-align:center;color:#6b7280;padding:24px;">暂无用户提交记录</td></tr>`;

      const adminHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>ClearNote AI 需求调研后台</title>
  <style>
    body { font-family: -apple-system, system-ui, sans-serif; background: #f6f7f5; padding: 32px; color: #18221f; }
    .box { max-width: 1100px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 28px; border: 1px solid #e2e8e4; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 14px; }
    th, td { border-bottom: 1px solid #eef2ef; padding: 10px 12px; text-align: left; vertical-align: top; }
    th { background: #f8faf9; color: #4b5954; font-weight: 600; }
  </style>
</head>
<body>
  <div class="box">
    <h1>轻译 ClearNote · AI 进阶版早期用户调研记录（共 ${items.length} 条）</h1>
    <p style="font-size:13px;color:#6b7280;">支持在链接后追加 <code>&amp;format=json</code> 导出原始 JSON。</p>
    <table>
      <thead>
        <tr>
          <th style="width:160px;">提交时间 (UTC)</th>
          <th>办公场景</th>
          <th>最期待的 AI 能力</th>
          <th>付费/使用偏好</th>
          <th>补充建议 / 内测邮箱</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
</body>
</html>`;
      return new Response(adminHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8" }
      });
    }

    return new Response("Not Found", { status: 404 });
  }
};
