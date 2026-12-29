export type UsageKnowledge={platform_or_merchant?:string|null;statement?:string|null;use_case?:string|null};

const categories:[string,RegExp][]=[
  ["Tkone",/tkone/i],
  ["广告投放",/广告|投流|ads?|cpc|facebook|meta|google\s*ads?|tiktok\s*ads?|tk广告|lazada|shopee|沃尔玛广告/i],
  ["物流配送",/物流|fedex|ups|usps|shipping|尾程/i],
  ["线上采购",/采购|ota|aliexpress|速卖通|amazon|亚马逊|alibaba|阿里巴巴|temu|shein|tixcraft|zozotown|kobo/i],
  ["AI / 云服务",/openai|chatgpt|claude|gemini|grok|cursor|coursor|gcp|cloud|yandex|ai场景/i],
  ["订阅与平台费用",/订阅|租金|月费|netflix|奈飞|etsy|shopify/i],
  ["支付与数字钱包",/paypal|apple\s*pay|google\s*pay|数字钱包|线下采购|线下消费|留学/i],
  ["官费与企业服务",/商标|知识产权|注册香港公司|uspto|官费/i]
];

export function usageCategory(item:UsageKnowledge){const text=[item.platform_or_merchant,item.statement].join(" ");return categories.find(([,pattern])=>pattern.test(text))?.[0]||"其他场景"}
export const usageCategoryOrder=[...categories.map(([name])=>name),"其他场景"];
export function deriveCardUsageTags(cardCode:string,items:UsageKnowledge[]){const text=items.map(item=>[item.platform_or_merchant,item.statement].join(" ")).join(" ");const tags:string[]=[];if(/tkone/i.test(text))tags.push("Tkone");if(/^E(?:3[7-9]|4[0-4])$/i.test(cardCode)||/openai|chatgpt|claude|gemini|grok|ai场景/i.test(text))tags.push("AI");if(/广告|投流|\bads?\b|cpc|facebook|meta/i.test(text))tags.push("广告");if(/gcp|google cloud|yandex cloud|云服务/i.test(text))tags.push("云服务");if(/线上采购|采购|ota|速卖通|aliexpress|amazon|亚马逊|alibaba|阿里巴巴|temu|shein|tixcraft|zozotown|kobo/i.test(text))tags.push("电商");if(/订阅|租金|月费|netflix|奈飞|etsy|shopify/i.test(text))tags.push("软件订阅");if(/物流|fedex|ups|usps|shipping|尾程/i.test(text))tags.push("物流");if(/paypal|apple\s*pay|google\s*pay|数字钱包|线下采购|线下消费|留学/i.test(text))tags.push("支付");if(/商标|知识产权|注册香港公司|uspto|官费/i.test(text))tags.push("官费");return tags.length?tags:["未分类"]}
export const usageTagOrder=["Tkone","AI","广告","云服务","电商","软件订阅","物流","支付","官费","未分类"];
