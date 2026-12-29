import assert from "node:assert/strict";
import test from "node:test";

test("首页可由生产构建服务端渲染",async()=>{const u=new URL("../dist/server/index.js",import.meta.url);u.searchParams.set("t",`${Date.now()}`);const {default:worker}=await import(u.href);const response=await worker.fetch(new Request("http://localhost/",{headers:{accept:"text/html"}}),{ASSETS:{fetch:async()=>new Response("Not found",{status:404})}},{waitUntil(){},passThroughOnException(){}});assert.equal(response.status,200);const html=await response.text();assert.match(html,/秋天出海/);assert.match(html,/正在载入安全知识库/);assert.doesNotMatch(html,/codex-preview/)});

test("品牌与合规联系方式使用统一的小写微信号", async () => {
  const { readFile } = await import("node:fs/promises");
  const app = await readFile(new URL("../app/VccApp.tsx", import.meta.url), "utf8");
  assert.match(app, /秋天出海/);
  assert.match(app, /const contact = "qiutianchuhai"/);
  assert.match(app, /秋天出海 · qiutianchuhai/);
  assert.match(app, /className="brand-mark">秋</);
  assert.equal(app.match(/微信：\{contact\}/g)?.length, 2);
  assert.doesNotMatch(app, /秋意浓|W_iamC/);
});

test("country rail is fixed without scrolling and card facts remain visible",async()=>{const fs=await import("node:fs/promises");const [css,app]=await Promise.all([fs.readFile(new URL("../app/globals.css",import.meta.url),"utf8"),fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8")]);assert.match(css,/\.country-list\s*\{\s*max-height:\s*none\s*!important;\s*overflow:\s*visible\s*!important/);assert.match(css,/\.workspace\s*\{\s*grid-template-columns:\s*minmax\(300px,\s*360px\)\s+minmax\(0,\s*1fr\)/);for(const label of ["卡片基础资料","原始卡头","卡等级 / 产品","数据来源","查询时间"])assert.match(app,new RegExp(label))});

test("usage view toggles back to all cards and card badges open details",async()=>{const fs=await import("node:fs/promises");const app=await fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8");assert.match(app,/function toggleScenarioView\(\)/);assert.match(app,/if\s*\(activeView\s*===\s*"scenarios"\)\s*showAllCards\(\)/);assert.match(app,/function openCardDetails\(cardId:\s*string, sceneId:\s*string\)/);assert.match(app,/className="scenario-card-link"/);assert.match(app,/scrollIntoView/)});

test("card filters expose only Visa, Mastercard and credit card without verification status",async()=>{const fs=await import("node:fs/promises");const app=await fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8");assert.match(app,/VISA\/维萨/);assert.match(app,/visa-logo\.svg/);assert.match(app,/MASTERCARD\/万事达/);assert.match(app,/mastercard-logo\.svg/);assert.match(app,/CREDIT\/信用卡/);assert.match(app,/版本号 34/);assert.doesNotMatch(app,/DC\/卡组织缩写/);assert.doesNotMatch(app,/UNCONFIRMED\/未确认/);assert.doesNotMatch(app,/<span>验证状态<\/span>/);assert.doesNotMatch(app,/verificationFilter/)});


test("card detail omits removed properties and verification badge",async()=>{const fs=await import("node:fs/promises");const app=await fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8");assert.doesNotMatch(app,/latest\?\.funding_type/);assert.doesNotMatch(app,/latest\?\.virtual_card_status/);assert.doesNotMatch(app,/latest\?\.prepaid_status/);assert.doesNotMatch(app,/confidence_score\s*!=\s*null/);assert.doesNotMatch(app,/card-info-title[^\n]*verificationStatus/)});

test("scenario badge preserves target country category",async()=>{const fs=await import("node:fs/promises");const app=await fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8");assert.ok(app.includes("setCountryFilter(cardCountryGroup(factsByCard.get(cardId)))"));assert.doesNotMatch(app,/setSelected\(cardId\);\s*showAllCards\(\)/);assert.match(app,/\.sort\(\(left,\s*right\)\s*=>\s*compareScenarioCardCodes/)});

test("Tkone scenario displays linked card information",async()=>{const fs=await import("node:fs/promises");const app=await fs.readFile(new URL("../app/VccApp.tsx",import.meta.url),"utf8");assert.match(app,/display_category\s*===\s*"Tkone"/);assert.match(app,/卡片信息：/);assert.match(app,/raw_card_header/);assert.match(app,/iin_8\s*\|\|\s*item\.card\.bin_6/)});
