import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { compareCardProfiles, compareScenarioCardCodes } from "../lib/card-sort.ts";
import { cardCountryGroup, cardMatchesQuery, countryGroupDefinitions, researchCountry } from "../lib/card-search.ts";
import { deriveCardUsageTags, usageCategory } from "../lib/usage-category.ts";
import { assertNoSensitivePaymentData, buildCardReport, classifyKnowledge, evaluateEvidence, normalizeHandyWebCapture, bilingualValue, parseCardInput, resolveFields, sanitizeExternalPayload, type ProviderRecord } from "../lib/core.ts";

test("解析 E39 示例并优先识别 8 位 IIN",()=>{const p=parseCardInput("E39 - MCUK23501901");assert.equal(p.internalCardCode,"E39");assert.equal(p.rawCardHeader,"MCUK23501901");assert.equal(p.bin6,"235019");assert.equal(p.iin8,"23501901");assert.equal(p.internalPrefix,"MCUK");assert.equal(p.requiresManualReview,false)});
test("兼容独立 6 位 BIN",()=>{const p=parseCardInput({internal_card_code:"S6",raw_card_header:"LEGACY 424242",bin:"424242"});assert.equal(p.bin6,"424242");assert.equal(p.iin8,null)});
test("无法识别 BIN 时标记人工确认",()=>{assert.equal(parseCardInput("NA1 - INTERNAL").requiresManualReview,true)});
test("拒绝疑似完整卡号、CVV 和有效期",()=>{const pan=["42424242","42424242"].join("");const cvv=["1","2","3"].join("");const expiry=["12","30"].join("/");assert.throws(()=>parseCardInput(`X - ${pan}`),/拒绝保存/);assert.throws(()=>assertNoSensitivePaymentData({notes:`CVV: ${cvv}`}),/拒绝保存/);assert.throws(()=>parseCardInput(`卡名：X\nBIN：424242\n有效期：${expiry}`),/拒绝保存/)});
test("识别重复与冲突资料",()=>{const old=[{id:"k1",statement:"支持使用并成功",platform_or_merchant:"A",use_case:"订阅"}];assert.equal(classifyKnowledge({statement:"支持使用并成功",platform:"A",useCase:"订阅"},old).kind,"duplicate");assert.equal(classifyKnowledge({statement:"不可用，支付失败",platform:"A",useCase:"订阅"},old).kind,"conflict")});
test("证据规则：A 级验证、双 B 验证、C 级仅 likely、冲突优先",()=>{assert.equal(evaluateEvidence([{direction:"supports",grade:"A",source:"issuer"}]).status,"verified");assert.equal(evaluateEvidence([{direction:"supports",grade:"B",source:"one"},{direction:"supports",grade:"B",source:"two"}]).status,"verified");assert.equal(evaluateEvidence([{direction:"supports",grade:"C",source:"db"}]).status,"likely");assert.equal(evaluateEvidence([{direction:"supports",grade:"A",source:"issuer"},{direction:"contradicts",grade:"A",source:"merchant"}]).status,"conflicting")});
test("外部原始响应脱敏且报告带合规说明",()=>{const pan=["42424242","42424242"].join("");const s=sanitizeExternalPayload({pan,bank:"Example"});assert.doesNotMatch(s,new RegExp(pan));assert.match(s,/REDACTED/);const r=buildCardReport({card:"E39"});assert.match(r.compliance_notice,/不得用于规避/)});

test("可解析纯 8 位 IIN 和多行中文字段",()=>{const bare=parseCardInput("23501901");assert.equal(bare.internalCardCode,"BIN-23501901");assert.equal(bare.bin6,"235019");assert.equal(bare.iin8,"23501901");const labeled=parseCardInput("卡名：E39\n原始卡头：MCUK23501901\nBIN/IIN：23501901");assert.equal(labeled.internalCardCode,"E39");assert.equal(labeled.rawCardHeader,"MCUK23501901")});

test("字段交叉验证保留冲突并为单一 C 级来源降级",()=>{const base=(name:string,grade:"A"|"B"|"C",network:string):ProviderRecord=>({providerId:name,queriedBin:"23501901",queryLength:8,source:{name,url:`https://${name}.example`,type:"test",grade,retrievedAt:new Date().toISOString()},fields:{payment_network:network},rawSummary:"{}",confidence:grade==="A"?95:grade==="B"?80:58});assert.equal(resolveFields([base("db","C","Mastercard")]).find(x=>x.field==="payment_network")?.status,"likely");assert.equal(resolveFields([base("p1","B","Mastercard"),base("p2","B","Mastercard")]).find(x=>x.field==="payment_network")?.status,"verified");const conflict=resolveFields([base("official","A","Mastercard"),base("db","C","Visa")]).find(x=>x.field==="payment_network");assert.equal(conflict?.status,"conflicting");assert.equal(conflict?.conflicts.length,2)});

test("HandyAPI 网页结果只映射页面明确字段",()=>{const record=normalizeHandyWebCapture({bin:"23501901",capturedAt:"2026-07-27T04:30:34.861Z",scheme:"MASTERCARD",type:"CREDIT",tier:"MASTERCARD B2B PRODUCT 1",issuer:"Sunrate Partners UK Limited",country:"United Kingdom",luhn:true});assert.equal(record.source.name,"HandyAPI BIN List");assert.equal(record.fields.payment_network,"MASTERCARD/万事达");assert.equal(record.fields.card_type,"CREDIT/信用卡");assert.equal(record.fields.product_name,"MASTERCARD B2B PRODUCT 1/万事达B2B产品1");assert.equal(record.fields.issuer_name,"Sunrate Partners UK Limited/寻汇合作伙伴英国有限公司");assert.equal(record.fields.issuer_country,"United Kingdom/英国");assert.equal(record.fields.issuer_country_code,null);assert.match(record.rawSummary,/Luhn/)});

test("服务端支持 HandyAPI 网页结果录入、字段溯源、增量更新和历史",async()=>{const source=await readFile(new URL("../worker/index.ts",import.meta.url),"utf8");assert.match(source,/return json\(\{error:"权限不足"\},403\)/);assert.match(source,/importHandyWebResult/);assert.match(source,/findExistingCard/);assert.match(source,/INSERT INTO card_field_evidence/);assert.match(source,/INSERT INTO research_runs/);assert.match(source,/handyapi_web_lookup/);assert.match(source,/INSERT INTO change_history/);assert.doesNotMatch(source,/HANDYAPI_API_KEY|PROFESSIONAL_BIN_API|BRAVE_SEARCH_API_KEY/)});
test("双语规则保持英文在前并允许代理提供中文翻译",()=>{assert.equal(bilingualValue("payment_network","MASTERCARD"),"MASTERCARD/万事达");assert.equal(bilingualValue("issuer_name","Example Bank","示例银行"),"Example Bank/示例银行");assert.equal(bilingualValue("issuer_name","Unknown Proper Name"),"Unknown Proper Name/中文名称未提供")});

test("批量卡片扩展翻译和数据迁移完整",async()=>{assert.equal(bilingualValue("product_name","MASTERCARD CORPORATE"),"MASTERCARD CORPORATE/万事达公司卡");assert.equal(bilingualValue("product_name","PREPAID CORPORATE T&E"),"PREPAID CORPORATE T&E/预付公司差旅卡");const sql=await readFile(new URL("../drizzle/0005_card_catalog_batch.sql",import.meta.url),"utf8");for(const value of ["23800300","53609700","52936014","428836","441112","556167","447420","489683","ETSY 扣店铺租金","Facebook 广告","Amazon Account Center"])assert.match(sql,new RegExp(value));assert.match(sql,/HandyAPI BIN List/)});

test("卡片按编号数字升序且无编号项置底",()=>{const cards=["UNASSIGNED","E37","C21","E09","E00","C17","E0W00009","C0000020","E01","C14-441112"].map(internal_card_code=>({internal_card_code})).sort(compareCardProfiles).map(x=>x.internal_card_code);assert.deepEqual(cards,["E00","E01","E09","E0W00009","C14-441112","C17","C0000020","C21","E37","UNASSIGNED"])});
test("可按中文国家卡分类搜索",()=>{const card={internal_card_code:"E09",bin_6:"525847"};const hongKong={issuer_country:"Hong Kong/中国香港",issuer_name:"Sunrate Solutions Limited/寻汇解决方案有限公司"};const unitedStates={issuer_country:"United States/美国"};assert.equal(cardMatchesQuery(card,hongKong,"中国香港卡"),true);assert.equal(cardMatchesQuery(card,hongKong,"香港"),true);assert.equal(cardMatchesQuery(card,hongKong,"美国卡"),false);assert.equal(cardMatchesQuery(card,unitedStates,"美国卡"),true);assert.equal(researchCountry(hongKong),"Hong Kong/中国香港")});
test("使用场景按业务类型归类",()=>{assert.equal(usageCategory({platform_or_merchant:"Tkone",statement:"单笔能刷超30万"}),"Tkone");assert.equal(usageCategory({platform_or_merchant:"Facebook Ads",statement:"广告投放"}),"广告投放");assert.equal(usageCategory({platform_or_merchant:"FedEx",statement:"美国物流尾程"}),"物流配送");assert.equal(usageCategory({platform_or_merchant:"OpenAI ChatGPT",statement:"AI 场景"}),"AI / 云服务");assert.equal(usageCategory({platform_or_merchant:"USPTO",statement:"美国商标局官费"}),"官费与企业服务")});
test("国家卡分组使用实际发卡地区",()=>{assert.equal(cardCountryGroup({issuer_country:"United States/美国"}),"us");assert.equal(cardCountryGroup({issuer_country:"United Kingdom/英国"}),"uk");assert.equal(cardCountryGroup({issuer_country:"Hong Kong/中国香港"}),"hk");assert.equal(cardCountryGroup({issuer_country:"Singapore/新加坡"}),"sg");assert.equal(cardCountryGroup({issuer_country:"Canada/加拿大"}),"other");assert.equal(cardCountryGroup({issuer_country:"Unknown"}),"other");assert.equal(countryGroupDefinitions.find(item=>item.key==="us")?.label,"美国卡");assert.equal(countryGroupDefinitions.map(item=>String(item.key)).includes("ca"),false)});
test("用途标签只来自明确资料且 E37 至 E44 全部包含 AI",()=>{for(let number=37;number<=44;number++)assert.ok(deriveCardUsageTags(`E${number}`,[]).includes("AI"));assert.deepEqual(deriveCardUsageTags("E12",[]),["未分类"]);assert.deepEqual(deriveCardUsageTags("E42",[]),["AI"]);const e39=deriveCardUsageTags("E39",[{platform_or_merchant:"Facebook Ads",statement:"Facebook 广告：E39"}]);assert.ok(e39.includes("AI"));assert.ok(e39.includes("广告"))});
test("generic use_case does not create advertising classification",()=>{const item={platform_or_merchant:"FedEx",statement:"物流尾程",use_case:"合法平台费用、广告、采购或物流支付"};assert.deepEqual(deriveCardUsageTags("E12",[item]),["物流"]);assert.equal(usageCategory(item),"物流配送")});

test("恢复六张有使用资料的 VCC 并保留未分配占位项删除状态",async()=>{const sql=await readFile(new URL("../drizzle/0008_restore_vcc_profiles.sql",import.meta.url),"utf8");for(const id of ["card-c17","card-c18","card-c19","card-e0w00009","card-e0w08","card-ew09"])assert.match(sql,new RegExp(id));assert.match(sql,/status = 'active'/);assert.match(sql,/"count":6/)});

test("公开快照包含 53 张卡片和 127 条知识",async()=>{const snapshot=JSON.parse(await readFile(new URL("../public/bootstrap.json",import.meta.url),"utf8")) as {cards:Array<Record<string,string>>;research:Array<Record<string,string>>;knowledge:Array<Record<string,string>>};assert.equal(snapshot.cards.length,53);assert.equal(snapshot.knowledge.length,127);const card=snapshot.cards.find(item=>item.internal_card_code==="S0000001");assert.ok(card);assert.equal(card.iin_8,"53317138");const research=snapshot.research.find(item=>item.card_profile_id===card.id);assert.ok(research);assert.equal(research.payment_network,"MASTERCARD/万事达");assert.equal(research.issuer_country,"Singapore/新加坡");assert.equal(research.issuer_name,"SUNRATE PTE LTD/寻汇有限公司");for(const code of ["S0000001","E00","E01"]){const profile=snapshot.cards.find(item=>item.internal_card_code===code);assert.ok(profile);assert.equal(snapshot.knowledge.some(item=>item.card_profile_id===profile.id&&item.platform_or_merchant==="Tkone"),true)}});

test("公开卡片的合规联系仅更新 G、P 系列和 S0000001，并保留唯一审计记录", async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/bootstrap.json", import.meta.url), "utf8")) as {
    cards: { id: string; internal_card_code: string; description: string }[];
    history: { id: string }[];
  };
  assert.equal(snapshot.cards.length, 53);
  for (const card of snapshot.cards) {
    assert.doesNotMatch(card.description, /W_iamC/, card.id);
  }
  // The G/P tests below cover the other 25 migrated IDs. G09 never carried the old contact.
  const tkone = snapshot.cards.find(card => card.internal_card_code === "S0000001");
  assert.ok(tkone);
  assert.match(tkone.description, /微信：qiutianchuhai/);
  assert.equal(snapshot.cards.filter(card => card.description.includes("微信：qiutianchuhai")).length, 26);
  assert.equal(snapshot.history.filter(row => row.id === "history-brand-contact-20261227").length, 1);
});

test("G 系列新增卡片保留 HandyAPI 溯源、Claude 场景与合规联系",async()=>{
  const snapshot=JSON.parse(await readFile(new URL("../public/bootstrap.json",import.meta.url),"utf8")) as {
    cards:Array<Record<string,string>>;research:Array<Record<string,string>>;knowledge:Array<Record<string,string>>;
  };
  const expected=[["G00","47210700"],["G06","40041606"],["G41","40041641"],["G77","43612077"],["G78","43612078"],["G79","43612079"],["G80","43612080"],["G81","43612081"]];
  for(const[code,iin]of expected){
    const card=snapshot.cards.find(item=>item.internal_card_code===code);assert.ok(card,`${code} 缺失`);assert.equal(card.iin_8,iin);assert.match(card.description,/微信：qiutianchuhai/);
    const research=snapshot.research.find(item=>item.card_profile_id===card.id);assert.ok(research,`${code} HandyAPI 记录缺失`);assert.equal(research.source_name,"HandyAPI BIN List");assert.equal(research.verification_status,"likely");assert.equal(research.payment_network,"VISA/维萨");assert.equal(research.card_type,"CREDIT/信用卡");assert.equal(research.issuer_country,"United States/美国");
    const claude=snapshot.knowledge.find(item=>item.card_profile_id===card.id&&item.platform_or_merchant==="Claude");assert.ok(claude,`${code} Claude 场景缺失`);assert.equal(claude.use_case,"AI 订阅");
  }
});

test("新增 HandyAPI 英文字段按英文/中文展示",()=>{assert.equal(bilingualValue("product_name","TRADITIONAL"),"TRADITIONAL/传统级");assert.equal(bilingualValue("product_name","BUSINESS"),"BUSINESS/商务级");assert.equal(bilingualValue("issuer_name","THE NATIONAL BANK OF INDIANAPOLIS"),"THE NATIONAL BANK OF INDIANAPOLIS/印第安纳波利斯国家银行");assert.equal(bilingualValue("issuer_name","COLUMN N.A."),"COLUMN N.A./Column N.A. 银行")});

test("P 系列分离内部短卡头属性、HandyAPI 证据、冲突和合规联系",async()=>{
  const snapshot=JSON.parse(await readFile(new URL("../public/bootstrap.json",import.meta.url),"utf8")) as {
    cards:Array<{id:string;internal_card_code:string;display_name:string;raw_card_header:string;bin_6:string|null;iin_8:string|null;description:string}>;
    research:Array<{card_profile_id:string;queried_bin:string;query_length:number;payment_network:string|null;product_name:string|null;issuer_name:string|null;issuer_country:string|null;source_name:string;source_type:string;source_grade:string;verification_status:string}>;
    internalAttributes:Array<{card_profile_id:string;raw_prefix:string;payment_network:string|null;issuer_country:string|null;availability_scope:string|null;card_mode:string|null;currencies:string|null;three_ds_status:string|null;cross_border_fee:string|null;source_name:string;source_url:string;source_grade:string;verification_status:string}>;
    knowledge:Array<{card_profile_id:string;statement:string;country_or_region:string|null;limitations:string}>;
    fieldValues:Array<{card_profile_id:string;field_name:string;verification_status:string;source_count:number}>;
    fieldEvidence:Array<{card_profile_id:string;field_name:string;source_grade:string}>;
    evidence:Array<{card_profile_id:string;source_grade:string}>;
  };
  const expected=[
    ["card-p38-4938","P38","4938"],["card-p17","P17","4917"],["card-p66","P66","4866"],
    ["card-p38-4288","P38","4288"],["card-p29","P29","5329"],["card-p57","P57","5157"],
    ["card-p34","P34","2234"],["card-p24","P24","5324"],["card-p62","P62","5362"],
    ["card-p46","P46","4746"],["card-p87","P87","6587"],["card-p67","P67","5367"],
    ["card-p20","P20","5450"],["card-p27","P27","53787827"],["card-p64","P64","6264"],
    ["card-p22","P22","53787222"],["card-p13","P13","4413"]
  ];
  for(const[id,code,header]of expected){
    const card=snapshot.cards.find(item=>item.id===id);assert.ok(card,`${id} 缺失`);assert.equal(card.internal_card_code,code);assert.equal(card.raw_card_header,header);assert.match(card.description,/微信：qiutianchuhai/);
    const knowledge=snapshot.knowledge.find(item=>item.card_profile_id===id);assert.ok(knowledge,`${id} 使用场景缺失`);
    const internal=snapshot.internalAttributes.find(item=>item.card_profile_id===id);assert.ok(internal,`${id} 内部属性缺失`);assert.equal(internal.raw_prefix,header);assert.equal(internal.source_grade,"D");
    if(header.length===4){assert.equal(card.bin_6,null);assert.equal(card.iin_8,null);assert.equal(snapshot.research.some(item=>item.card_profile_id===id),false);assert.equal(internal.verification_status,"manual_review");}
  }
  assert.equal(snapshot.cards.filter(item=>item.internal_card_code==="P38").length,2);
  assert.deepEqual(snapshot.cards.filter(item=>item.internal_card_code==="P38").map(item=>item.display_name),["P38","P38"]);
  assert.equal(snapshot.research.some(item=>item.query_length===4),false);
  assert.equal(snapshot.internalAttributes.length,17);
  const p27=snapshot.research.find(item=>item.card_profile_id==="card-p27");assert.equal(p27?.queried_bin,"53787827");assert.equal(p27?.query_length,8);assert.equal(p27?.payment_network,"MASTERCARD/万事达");assert.equal(p27?.product_name,"PLATINUM/白金卡");assert.equal(p27?.issuer_name,"The Saudi National Bank/沙特国家银行");assert.equal(p27?.issuer_country,"Saudi Arabia/沙特阿拉伯");assert.equal(p27?.source_name,"HandyAPI BIN List");assert.equal(p27?.source_grade,"C");assert.equal(p27?.verification_status,"likely");
  const p22=snapshot.research.find(item=>item.card_profile_id==="card-p22");assert.equal(p22?.queried_bin,"53787222");assert.equal(p22?.query_length,8);assert.equal(p22?.product_name,"MASTERCARD WORLD ELITE/万事达世界精英卡");assert.equal(p22?.issuer_name,"Interaudi Bank/中文名称未提供");assert.equal(p22?.issuer_country,"United States/美国");assert.equal(p22?.verification_status,"likely");
  for(const id of ["card-p27","card-p22"]){const country=snapshot.fieldValues.find(item=>item.card_profile_id===id&&item.field_name==="issuer_country");assert.equal(country?.verification_status,"conflicting");assert.equal(country?.source_count,2);assert.equal(snapshot.fieldEvidence.filter(item=>item.card_profile_id===id&&item.field_name==="issuer_country").length,2);assert.equal(snapshot.internalAttributes.find(item=>item.card_profile_id===id)?.verification_status,"conflicting");}
  const p87=snapshot.internalAttributes.find(item=>item.card_profile_id==="card-p87");assert.equal(p87?.issuer_country,"United Kingdom/英国");assert.match(p87?.source_name??"",/用户明确确认/);assert.match(snapshot.knowledge.find(item=>item.card_profile_id==="card-p87")?.country_or_region??"",/United Kingdom\/英国/);
  assert.equal(snapshot.internalAttributes.find(item=>item.card_profile_id==="card-p29")?.card_mode,"常规卡");
  for(const item of snapshot.internalAttributes.filter(item=>item.card_profile_id!=="card-p29"))assert.match(item.card_mode??"",/共享卡/);
  assert.match(snapshot.internalAttributes.find(item=>item.card_profile_id==="card-p66")?.cross_border_fee??"",/非美地区交易有跨境交易手续费，费率未提供/);
  assert.match(snapshot.internalAttributes.find(item=>item.card_profile_id==="card-p27")?.cross_border_fee??"",/无法确认/);
  const validGrades=new Set(["A","B","C","D"]);for(const item of [...snapshot.research,...snapshot.internalAttributes,...snapshot.fieldEvidence,...snapshot.evidence])assert.ok(validGrades.has(item.source_grade),`无效证据等级：${item.source_grade}`);
});

test("P 系列场景可按投流、Meta、OTA、物流和线下消费归类",()=>{
  assert.equal(usageCategory({platform_or_merchant:"Meta 广告",statement:"广告投流"}),"广告投放");
  assert.equal(usageCategory({platform_or_merchant:"OTA",statement:"OTA 与采购"}),"线上采购");
  assert.equal(usageCategory({platform_or_merchant:"线下消费与留学",statement:"线下消费和留学"}),"支付与数字钱包");
  assert.ok(deriveCardUsageTags("P64",[{platform_or_merchant:"Meta 广告",statement:"Meta 备用"}]).includes("广告"));
  assert.ok(deriveCardUsageTags("P13",[{platform_or_merchant:"OTA",statement:"仅用于 OTA"}]).includes("电商"));
});

test("P 系列 HandyAPI 新字段按英文/中文展示",()=>{
  assert.equal(bilingualValue("product_name","MASTERCARD WORLD ELITE"),"MASTERCARD WORLD ELITE/万事达世界精英卡");
  assert.equal(bilingualValue("issuer_country","Saudi Arabia"),"Saudi Arabia/沙特阿拉伯");
  assert.equal(bilingualValue("issuer_name","The Saudi National Bank"),"The Saudi National Bank/沙特国家银行");
});

test("Cloudflare 公开部署不配置 D1",async()=>{const wrangler=await readFile(new URL("../wrangler.jsonc",import.meta.url),"utf8");assert.doesNotMatch(wrangler,/\bd1_databases\b/);assert.doesNotMatch(wrangler,/"binding"\s*:\s*"DB"/)});

test("scenario card series order",()=>{const codes=["P38","G80","S02","E39","C21","E01","P17","G06"].sort(compareScenarioCardCodes);assert.deepEqual(codes,["E01","E39","S02","G06","G80","P17","P38","C21"])});
