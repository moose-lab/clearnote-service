import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

// Written out instead of imported from src/seo.js, so a wrong value there fails the tests.
const STORE_URL =
  "https://chromewebstore.google.com/detail/clearnote-%E8%BD%BB%E8%AF%91-%C2%B7-%E8%8B%B1%E6%96%87%E5%8A%9E%E5%85%AC%E7%BF%BB%E8%AF%91%E4%B8%8E%E8%AF%AD%E6%B3%95%E4%BC%B4/kbkgcokhfpoakggkmpmmdihneeaopfbk";
const OLD_LISTING_ID = "opanmcahdimpefbpfghapehgladdfjkb";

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

test("Every public Chrome Web Store link is exactly the current listing URL", async () => {
  const getText = async (path) => {
    const res = await worker.fetch(
      new Request(`https://desk.minghao.si${path}`),
      { SITE_URL: "https://desk.minghao.si" },
      { waitUntil() {} }
    );
    assert.equal(res.status, 200, path);
    const text = await res.text();
    assert.ok(!text.includes(OLD_LISTING_ID), `${path} must not link to the old listing`);
    return text;
  };

  // Exact counts, so a store link that is removed or pointed at another site also fails.
  const expectedLinkCounts = {
    "/": 6,
    "/support": 2,
    "/support?from=clearnote": 2,
    "/privacy": 1,
    "/terms": 1
  };
  for (const [path, count] of Object.entries(expectedLinkCounts)) {
    const html = await getText(path);
    const storeLinks = [...html.matchAll(/href="([^"]*chromewebstore\.google\.com[^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(storeLinks, Array(count).fill(STORE_URL), path);
  }

  const landingHtml = await getText("/");
  const ctaTags = landingHtml.match(/<a\b[^>]*data-cta="cws-[^>]*>/g) || [];
  assert.equal(ctaTags.length, 5);
  for (const tag of ctaTags) assert.ok(tag.includes(`href="${STORE_URL}"`), tag);

  const jsonLd = JSON.parse(landingHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const software = jsonLd["@graph"].find((n) => n["@type"] === "SoftwareApplication");
  assert.equal(software.downloadUrl, STORE_URL);
  assert.equal(software.installUrl, STORE_URL);
  assert.ok(software.sameAs.includes(STORE_URL));

  const llmsLines = (await getText("/llms.txt")).split("\n");
  assert.ok(llmsLines.includes(`- **Chrome Web Store**: ${STORE_URL}`));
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
  assert.match(sitemapXml, /<loc>https:\/\/desk\.minghao\.si\/support<\/loc>/);
  assert.match(sitemapXml, /<loc>https:\/\/desk\.minghao\.si\/terms<\/loc>/);

  const llmsRes = await worker.fetch(new Request("https://desk.minghao.si/llms.txt"), env, {});
  assert.equal(llmsRes.status, 200);
  assert.match(llmsRes.headers.get("Content-Type") || "", /text\/plain/i);
  const llmsTxt = await llmsRes.text();
  assert.match(llmsTxt, /https:\/\/desk\.minghao\.si\//);
  assert.match(llmsTxt, /Li Minghao/);
  assert.match(llmsTxt, /clearnote\.app/);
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

  const supportRes = await worker.fetch(new Request("https://desk.minghao.si/support"), env, {});
  assert.equal(supportRes.status, 200);
  assert.match(supportRes.headers.get("Content-Type") || "", /text\/html/i);

  const termsRes = await worker.fetch(new Request("https://desk.minghao.si/terms"), env, {});
  assert.equal(termsRes.status, 200);
  assert.match(termsRes.headers.get("Content-Type") || "", /text\/html/i);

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

test("Landing page exposes secondary support entries below FAQ and in the footer", async () => {
  const req = new Request("https://desk.minghao.si/", { method: "GET" });
  const res = await worker.fetch(req, { SITE_URL: "https://desk.minghao.si" }, { waitUntil() {} });
  assert.equal(res.status, 200);
  const html = await res.text();

  const faqIdx = html.indexOf("常见问题（FAQ）");
  const supportIdx = html.indexOf("使用中遇到问题？告诉我们");
  const ctaIdx = html.indexOf("让每天的英文邮件、Slack 与文档更轻松");
  assert.ok(faqIdx >= 0, "FAQ heading must exist");
  assert.ok(supportIdx > faqIdx, "Support entry must appear after the FAQ heading");
  assert.ok(ctaIdx > supportIdx, "Support entry must appear before the bottom install CTA");
  assert.match(html, /只需写你遇到的问题。/);
  assert.match(html, /href="\/support\?from=clearnote"/);
  assert.match(html, /支持与 FAQ \(Support\)/);
  assert.match(html, /支持与反馈/);

  const supportLinks = html.match(/href="\/support\?from=clearnote"/g) || [];
  assert.ok(supportLinks.length >= 2, "FAQ-below entry and footer feedback link must both point to /support?from=clearnote");
  assert.match(html, /class="btn btn-secondary"[^>]*href="\/support\?from=clearnote"|href="\/support\?from=clearnote"[^>]*class="btn btn-secondary"/);
  assert.doesNotMatch(html, /support@clearnote\.app/);
});

test("GET /support renders a one-field problem form, source label, FAQ, and contact links", async () => {
  const env = { SITE_URL: "https://desk.minghao.si" };

  const withSource = await worker.fetch(
    new Request("https://desk.minghao.si/support?from=clearnote"),
    env,
    { waitUntil() {} }
  );
  assert.equal(withSource.status, 200);
  const sourcedHtml = await withSource.text();
  assert.match(sourcedHtml, /你在使用中遇到了什么问题？/);
  assert.match(sourcedHtml, /来自：轻译 ClearNote/);
  assert.match(sourcedHtml, /联系邮箱（选填）/);
  assert.match(sourcedHtml, /id="support-feedback-form"/);
  assert.match(sourcedHtml, /常见问题与快速排查/);
  assert.match(sourcedHtml, /GitHub Issues \(moose-lab\/clearnote-extension\)/);
  assert.match(sourcedHtml, /@liminghao001/);
  assert.doesNotMatch(sourcedHtml, /请选择问题类型|问题分类|feedback type|category/i);
  assert.doesNotMatch(sourcedHtml, /support@clearnote\.app/);
  assert.equal((sourcedHtml.match(/<textarea/g) || []).length, 1);

  const withoutSource = await worker.fetch(new Request("https://desk.minghao.si/support"), env, {
    waitUntil() {}
  });
  assert.equal(withoutSource.status, 200);
  const plainHtml = await withoutSource.text();
  assert.match(plainHtml, /你在使用中遇到了什么问题？/);
  assert.doesNotMatch(plainHtml, /来自：轻译 ClearNote/);
  assert.doesNotMatch(plainHtml, /请选择问题类型|问题分类/);
  assert.match(plainHtml, /常见问题与快速排查/);
});

test("POST /api/survey stores landing problem reports without breaking the extension survey payload", async () => {
  const stored = [];
  const env = {
    SURVEY_KV: {
      async put(key, value) {
        stored.push({ key, value: JSON.parse(value) });
      }
    }
  };

  const oldPayload = {
    scenes: ["slack", "gmail"],
    desiredFeatures: ["tone-explain"],
    preferredPlan: "monthly",
    noteOrContact: "need-beta@example.com"
  };
  const oldRes = await worker.fetch(
    new Request("https://desk.minghao.si/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(oldPayload)
    }),
    env,
    { waitUntil() {} }
  );
  assert.equal(oldRes.status, 200);
  const oldJson = await oldRes.json();
  assert.equal(oldJson.ok, true);
  assert.equal(stored.length, 1);
  assert.deepEqual(stored[0].value.scenes, ["slack", "gmail"]);
  assert.deepEqual(stored[0].value.desiredFeatures, ["tone-explain"]);
  assert.equal(stored[0].value.preferredPlan, "monthly");
  assert.equal(stored[0].value.noteOrContact, "need-beta@example.com");
  assert.equal(stored[0].value.kind, undefined);
  assert.equal(stored[0].value.contactEmail, undefined);

  const reportRes = await worker.fetch(
    new Request("https://desk.minghao.si/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preferredPlan: "problem-report:clearnote",
        noteOrContact: "侧边栏翻译后无法复制译文",
        contactEmail: "user@example.com"
      })
    }),
    env,
    { waitUntil() {} }
  );
  assert.equal(reportRes.status, 200);
  const reportJson = await reportRes.json();
  assert.equal(reportJson.ok, true);
  assert.equal(stored.length, 2);
  assert.equal(stored[1].value.kind, "problem-report");
  assert.equal(stored[1].value.sourceProduct, "clearnote");
  assert.equal(stored[1].value.preferredPlan, "problem-report:clearnote");
  assert.equal(stored[1].value.noteOrContact, "侧边栏翻译后无法复制译文");
  assert.equal(stored[1].value.contactEmail, "user@example.com");
  assert.deepEqual(stored[1].value.scenes, []);
  assert.deepEqual(stored[1].value.desiredFeatures, []);

  const noEmailRes = await worker.fetch(
    new Request("https://desk.minghao.si/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preferredPlan: "problem-report:unknown",
        noteOrContact: "没有来源参数时也应能提交"
      })
    }),
    env,
    { waitUntil() {} }
  );
  assert.equal(noEmailRes.status, 200);
  assert.equal(stored[2].value.noteOrContact, "没有来源参数时也应能提交");
  assert.equal(stored[2].value.contactEmail, undefined);

  const missingProblem = await worker.fetch(
    new Request("https://desk.minghao.si/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preferredPlan: "problem-report:clearnote",
        noteOrContact: "   "
      })
    }),
    env,
    { waitUntil() {} }
  );
  assert.equal(missingProblem.status, 400);

  const tooLarge = await worker.fetch(
    new Request("https://desk.minghao.si/api/survey", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ noteOrContact: "x".repeat(5000) })
    }),
    env,
    { waitUntil() {} }
  );
  assert.equal(tooLarge.status, 413);
});
