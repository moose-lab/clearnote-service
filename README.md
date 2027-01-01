# ClearNote Landing Page & Edge Service (`clearnote-service`)

官方落地页（<https://desk.minghao.si>）与轻译 ClearNote 无日志边缘翻译网关（基于 Cloudflare Workers + KV）。

## 服务能力

1. **官方落地页（基于 `DESIGN.md` & SEO 规范构建）**：<https://desk.minghao.si/>
   - 在线交互式英文语法纠错 + 中英双语「为什么这样改」演示
   - 英文消息流实时翻译体验（直连 `/api/translate`）
   - 多处最短路径 CTA（统一指向 Chrome Web Store 一键安装；链接只在 `src/seo.js` 的 `CHROME_WEB_STORE_URL` 维护）
   - 病毒式分享工具栏（一键复制推荐文案、直链、X / LinkedIn 分享与 `1200×630` 品牌 OG 图）
2. **技术 SEO 与 AI 搜索基础设施**：
   - `/robots.txt`、`/sitemap.xml`、`/llms.txt`、`/og-image.png`、`SoftwareApplication + FAQPage` JSON-LD
   - 域名防重复收录：`desk.minghao.si` 返回 `index, follow`，`*.workers.dev` 自动返回 `noindex, follow` 且 canonical 指向 `https://desk.minghao.si/`
3. **无日志边缘翻译网关**：`POST https://desk.minghao.si/api/translate`
4. **隐私权政策页**：<https://desk.minghao.si/privacy>
5. **支持与帮助页**：<https://desk.minghao.si/support>（落地页入口带 `?from=clearnote`，可提交一栏问题反馈）
6. **使用条款页**：<https://desk.minghao.si/terms>
7. **早期用户调研回收**：`POST /api/survey`（插件问卷与落地页问题反馈共用；问题反馈用 `preferredPlan=problem-report:<source>` 区分）

## 接入 SEO 管理与分析工具

复制 `wrangler.toml.example` 为 `wrangler.toml` 后，在 `[vars]` 填入对应凭据并重新部署即可生效：

- `GSC_VERIFICATION`：Google Search Console HTML Meta 验证码（并提交 `https://desk.minghao.si/sitemap.xml`）
- `BING_VERIFICATION` / `INDEXNOW_KEY`：Bing Webmaster 验证与 IndexNow 自动校验文件（`/${INDEXNOW_KEY}.txt`）
- `CF_ANALYTICS_TOKEN`：Cloudflare Web Analytics 零 Cookie 统计 Token
- `GA4_MEASUREMENT_ID`：可选 Google Analytics 4 衡量 ID（自动追踪各 `data-cta` 安装转化点击）

## 本地测试与部署

```bash
# 运行全部自动化测试
node --test tests/worker.test.mjs

# 部署到 Cloudflare Workers & desk.minghao.si
wrangler deploy --config wrangler.toml
```
