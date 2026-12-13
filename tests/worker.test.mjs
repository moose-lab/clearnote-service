import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("POST /api/translate proxies via POST to upstream and handles fallback cleanly", async () => {
  const origFetch = globalThis.fetch;
  const upstreamCalls = [];

  globalThis.fetch = async (url, opts = {}) => {
    const u = String(url);
    upstreamCalls.push({ url: u, method: opts.method || "GET", body: opts.body || "" });
    if (u.includes("translate.googleapis.com")) {
      return new Response(
        JSON.stringify([[["请查收更新后的项目排期。", "Please check the updated schedule."]]]),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    throw new Error(`Unexpected upstream: ${u}`);
  };

  try {
    const req = new Request("https://clearnote-service.moosemosse19.workers.dev/api/translate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": "203.0.113.10"
      },
      body: JSON.stringify({
        text: "Please check the updated schedule.",
        sourceLang: "en",
        targetLang: "zh-CN"
      })
    });

    const res = await worker.fetch(req, {}, { waitUntil() {} });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");

    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.translatedText, "请查收更新后的项目排期。");
    assert.equal(data.provider, "edge-google-gtx");
    assert.equal(upstreamCalls.length, 1);
    assert.equal(upstreamCalls[0].method, "POST");
  } finally {
    globalThis.fetch = origFetch;
  }
});

test("POST /api/translate rejects payloads exceeding 6000 characters with 413", async () => {
  const req = new Request("https://clearnote-service.moosemosse19.workers.dev/api/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: "a".repeat(6005),
      sourceLang: "en",
      targetLang: "zh-CN"
    })
  });

  const res = await worker.fetch(req, {}, { waitUntil() {} });
  assert.equal(res.status, 413);
  const data = await res.json();
  assert.equal(data.ok, false);
  assert.equal(data.code, "PAYLOAD_TOO_LARGE");
});

test("GET https://desk.minghao.si/ returns canonical indexable landing page with JSON-LD, CTAs, and viral share toolkit", async () => {
  const req = new Request("https://desk.minghao.si/", { method: "GET" });
  const res = await worker.fetch(req, { SITE_URL: "https://desk.minghao.si" }, { waitUntil() {} });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("Content-Type") || "", /text\/html/i);

  const html = await res.text();
  assert.match(html, /<html lang="zh-CN">/);
  assert.match(html, /<title>轻译 ClearNote — 英文办公翻译与中式英语语法纠错 Chrome 插件<\/title>/);
  assert.match(html, /--paper:\s*#F7F5EE/);
  assert.match(html, /--marker:\s*#2A4BD7/);
  assert.match(html, /免费添加到 Chrome ↗/);
  assert.match(html, /遵循 Chrome 安全规范/);
  assert.match(html, /X \(Twitter\)、Reddit/);
  assert.doesNotMatch(html, /data-hero-view=/);
  assert.match(html, /<link rel="canonical" href="https:\/\/desk\.minghao\.si\/" \/>/);
  assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large/);
  assert.match(html, /property="og:image" content="https:\/\/desk\.minghao\.si\/og-image\.png"/);

  // Exactly one H1
  const h1Matches = html.match(/<h1[\s>]/g) || [];
  assert.equal(h1Matches.length, 1);

  // CTAs & viral share (Live Chrome Web Store one-click install only, no manual ZIP CTA)
  assert.match(html, /chromewebstore\.google\.com\/detail\/clearnote-.*\/opanmcahdimpefbpfghapehgladdfjkb/);
  assert.doesNotMatch(html, /kbkgcokhfpoakggkmpmmdihneeaopfbk/);
  assert.doesNotMatch(html, /data-cta="zip-/);
  assert.doesNotMatch(html, /clearnote-extension-v1\.0\.2\.zip/);
  assert.match(html, /data-share="copy-pitch"/);
  assert.match(html, /data-share="copy-url"/);
  assert.match(html, /data-share="x"/);
  assert.match(html, /data-share="linkedin"/);

  // JSON-LD parsing & schema validation
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(ldMatch, "JSON-LD script block must exist");
  const jsonLd = JSON.parse(ldMatch[1]);
  assert.equal(jsonLd["@context"], "https://schema.org");
  assert.ok(Array.isArray(jsonLd["@graph"]));
  const software = jsonLd["@graph"].find((n) => n["@type"] === "SoftwareApplication");
  const faq = jsonLd["@graph"].find((n) => n["@type"] === "FAQPage");
  assert.ok(software, "SoftwareApplication node must exist");
  assert.equal(software.url, "https://desk.minghao.si/");
  assert.ok(faq, "FAQPage node must exist");
  assert.equal(faq.mainEntity.length, 7);
  assert.equal(software.author.name, "Li Minghao");
  assert.match(html, /clearnote\.app/);
  assert.match(html, /现已可用/);
});

test("GET https://clearnote-service.moosemosse19.workers.dev/ returns noindex, follow with canonical desk.minghao.si", async () => {
  const req = new Request("https://clearnote-service.moosemosse19.workers.dev/", { method: "GET" });
  const res = await worker.fetch(
    req,
    {
      SITE_URL: "https://desk.minghao.si",
      CF_ANALYTICS_TOKEN: "cf-tok-123",
      GA4_MEASUREMENT_ID: "G-TEST1234"
    },
    { waitUntil() {} }
  );
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<meta name="robots" content="noindex, follow" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/desk\.minghao\.si\/" \/>/);
  assert.doesNotMatch(html, /static\.cloudflareinsights\.com/);
  assert.doesNotMatch(html, /googletagmanager\.com\/gtag\/js/);
});

test("SEO routes (/robots.txt, /sitemap.xml, /llms.txt, /og-image.png, /og-image.svg, /favicon.svg, /icon-128.png, /privacy, /health) return 200 with expected content", async () => {
  const env = { SITE_URL: "https://desk.minghao.si" };

  const robotsRes = await worker.fetch(new Request("https://desk.minghao.si/robots.txt"), env, {});
  assert.equal(robotsRes.status, 200);
  assert.match(robotsRes.headers.get("Content-Type") || "", /text\/plain/i);
  const robotsTxt = await robotsRes.text();
  assert.match(robotsTxt, /Disallow: \/admin\//);
  assert.match(robotsTxt, /Disallow: \/api\//);
  assert.match(robotsTxt, /User-agent: OAI-SearchBot/);
  assert.match(robotsTxt, /User-agent: Claude-SearchBot/);
  assert.match(robotsTxt, /Sitemap: https:\/\/desk\.minghao\.si\/sitemap\.xml/);

  const sitemapRes = await worker.fetch(new Request("https://desk.minghao.si/sitemap.xml"), env, {});
  assert.equal(sitemapRes.status, 200);
  assert.match(sitemapRes.headers.get("Content-Type") || "", /application\/xml/i);
  const sitemapXml = await sitemapRes.text();
  assert.match(sitemapXml, /<loc>https:\/\/desk\.minghao\.si\/<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/desk\.minghao\.si\/privacy<\/loc>/);

  const llmsRes = await worker.fetch(new Request("https://desk.minghao.si/llms.txt"), env, {});
  assert.equal(llmsRes.status, 200);
  assert.match(llmsRes.headers.get("Content-Type") || "", /text\/plain/i);
  const llmsTxt = await llmsRes.text();
  assert.match(llmsTxt, /https:\/\/desk\.minghao\.si\//);
  assert.match(llmsTxt, /Li Minghao/);
  assert.match(llmsTxt, /clearnote\.app/);
  assert.match(llmsTxt, /chromewebstore\.google\.com\/detail\/clearnote-.*\/opanmcahdimpefbpfghapehgladdfjkb/);
  assert.match(llmsTxt, /github\.com\/moose-lab\/clearnote-extension/);

  const ogPngRes = await worker.fetch(new Request("https://desk.minghao.si/og-image.png"), env, {});
  assert.equal(ogPngRes.status, 200);
  assert.equal(ogPngRes.headers.get("Content-Type"), "image/png");
  const pngBytes = new Uint8Array(await ogPngRes.arrayBuffer());
  // PNG magic header: 89 50 4E 47
  assert.deepEqual(Array.from(pngBytes.slice(0, 4)), [0x89, 0x50, 0x4e, 0x47]);

  const ogSvgRes = await worker.fetch(new Request("https://desk.minghao.si/og-image.svg"), env, {});
  assert.equal(ogSvgRes.status, 200);
  assert.match(ogSvgRes.headers.get("Content-Type") || "", /image\/svg\+xml/i);

  const favSvgRes = await worker.fetch(new Request("https://desk.minghao.si/favicon.svg"), env, {});
  assert.equal(favSvgRes.status, 200);
  assert.match(favSvgRes.headers.get("Content-Type") || "", /image\/svg\+xml/i);

  const icon128Res = await worker.fetch(new Request("https://desk.minghao.si/icon-128.png"), env, {});
  assert.equal(icon128Res.status, 200);
  assert.equal(icon128Res.headers.get("Content-Type"), "image/png");

  const privacyRes = await worker.fetch(new Request("https://desk.minghao.si/privacy"), env, {});
  assert.equal(privacyRes.status, 200);
  assert.match(privacyRes.headers.get("Content-Type") || "", /text\/html/i);

  const healthRes = await worker.fetch(new Request("https://desk.minghao.si/health"), env, {});
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
});

test("Env-var SEO verification tags, analytics scripts, and IndexNow key route render when populated", async () => {
  const env = {
    SITE_URL: "https://desk.minghao.si",
    GSC_VERIFICATION: "gsc-verify-token-abc",
    BING_VERIFICATION: "bing-verify-token-xyz",
    INDEXNOW_KEY: "indexnowkey987654",
    CF_ANALYTICS_TOKEN: "cf-beacon-token-111",
    GA4_MEASUREMENT_ID: "G-CLEARNOTE1"
  };

  const homeRes = await worker.fetch(new Request("https://desk.minghao.si/"), env, {});
  assert.equal(homeRes.status, 200);
  const html = await homeRes.text();
  assert.match(html, /<meta name="google-site-verification" content="gsc-verify-token-abc" \/>/);
  assert.match(html, /<meta name="msvalidate\.01" content="bing-verify-token-xyz" \/>/);
  assert.match(html, /static\.cloudflareinsights\.com\/beacon\.min\.js/);
  assert.match(html, /cf-beacon-token-111/);
  assert.match(html, /googletagmanager\.com\/gtag\/js\?id=G-CLEARNOTE1/);

  const idxRes = await worker.fetch(new Request("https://desk.minghao.si/indexnowkey987654.txt"), env, {});
  assert.equal(idxRes.status, 200);
  assert.match(idxRes.headers.get("Content-Type") || "", /text\/plain/i);
  assert.equal(await idxRes.text(), "indexnowkey987654");
});

test("Landing page inline grammar analyzer finishes instantly without infinite RegExp loop and supports ETag 304", async () => {
  const req = new Request("https://desk.minghao.si/", { method: "GET" });
  const res = await worker.fetch(req, { SITE_URL: "https://desk.minghao.si" }, { waitUntil() {} });
  assert.equal(res.status, 200);
  const cc = res.headers.get("Cache-Control") || "";
  assert.ok(cc.includes("s-maxage=86400"), `Expected CDN s-maxage header, got: ${cc}`);
  assert.ok(cc.includes("stale-while-revalidate="), `Expected stale-while-revalidate header, got: ${cc}`);
  const etag = res.headers.get("ETag");
  assert.ok(etag, "Expected weak ETag on landing page");

  // Verify 304 Not Modified when If-None-Match matches
  const res304 = await worker.fetch(
    new Request("https://desk.minghao.si/", { headers: { "If-None-Match": etag } }),
    { SITE_URL: "https://desk.minghao.si" },
    { waitUntil() {} }
  );
  assert.equal(res304.status, 304);

  // Extract GRAMMAR_PRESETS + GRAMMAR_RULES + analyzeGrammar from rendered HTML and execute on every preset
  const html = await res.text();
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);
  assert.ok(scriptMatch, "Expected inline landing script");
  const scriptSrc = scriptMatch[1];
  const rulesBlock = scriptSrc.match(/var GRAMMAR_PRESETS = [\s\S]*?function analyzeGrammar\(text\) \{[\s\S]*?return nonOverlap;\s*\}/);
  assert.ok(rulesBlock, "Expected analyzeGrammar implementation in inline script");

  const start = Date.now();
  const stubDoc = { getElementById: () => null };
  const runner = new Function("document", `${rulesBlock[0]}; return GRAMMAR_PRESETS.map((p) => analyzeGrammar(p));`);
  const results = runner(stubDoc);
  const elapsed = Date.now() - start;

  assert.ok(elapsed < 100, `analyzeGrammar took too long (${elapsed}ms)`);
  assert.equal(results.length, 4);
  assert.ok(results.every((r) => Array.isArray(r) && r.length >= 1), "Every preset should produce >= 1 grammar finding");
});
