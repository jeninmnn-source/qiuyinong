import type { CardField } from "./types.ts";

const exact:Partial<Record<CardField,Record<string,string>>>={
  payment_network:{MASTERCARD:"万事达",VISA:"维萨",AMEX:"美国运通","AMERICAN EXPRESS":"美国运通",DISCOVER:"发现卡",UNIONPAY:"银联",JCB:"JCB日本国际信用卡"},
  card_type:{CREDIT:"信用卡",DEBIT:"借记卡",PREPAID:"预付卡",CHARGE:"签账卡"},
  product_name:{"MASTERCARD B2B PRODUCT 1":"万事达B2B产品1","MASTERCARD B2B PRODUCT 11":"万事达B2B产品11","MASTERCARD CORPORATE":"万事达公司卡","COMMERCIAL DEBIT":"商业借记卡","PREPAID PURCHASING":"预付采购卡",PURCHASING:"采购卡","MASTERCARD B2B VIP 7":"万事达B2B贵宾7","PREPAID CORPORATE T&E":"预付公司差旅卡",PLATINUM:"白金卡",GOLD:"金卡",CLASSIC:"经典卡",STANDARD:"标准卡",TRADITIONAL:"传统级",BUSINESS:"商务级",WORLD:"世界卡","WORLD ELITE":"世界精英卡","MASTERCARD WORLD ELITE":"万事达世界精英卡"},
  issuer_country:{"United Kingdom":"英国","United States":"美国","Saudi Arabia":"沙特阿拉伯",Australia:"澳大利亚",Canada:"加拿大",Singapore:"新加坡",Japan:"日本",China:"中国","Hong Kong":"中国香港"},
  issuer_name:{"Sunrate Partners UK Limited":"寻汇合作伙伴英国有限公司","Sunrate Solutions Limited":"寻汇解决方案有限公司","SUNRATE PTE LTD":"寻汇私人有限公司","THE CENTRAL TRUST BANK":"中央信托银行","Central Trust Bank, The":"中央信托银行","MVB BANK, INC":"MVB银行股份有限公司","THE NATIONAL BANK OF INDIANAPOLIS":"印第安纳波利斯国家银行","COLUMN N.A.":"Column N.A. 银行","The Saudi National Bank":"沙特国家银行"},
};

export function bilingualValue(field:CardField,value:string|null|undefined,translation?:string|null){
  if(value===null||value===undefined||value.trim()==="")return null;
  const english=value.trim();
  if(english.includes("/"))return english;
  const chinese=translation?.trim()||exact[field]?.[english]||exact[field]?.[english.toUpperCase()];
  return chinese?`${english}/${chinese}`:`${english}/中文名称未提供`;
}

export function bilingualBoolean(value:string|boolean|null|undefined){
  if(value===null||value===undefined)return null;
  const english=String(value).toLowerCase();
  return `${english}/${english==="true"?"是":english==="false"?"否":"无法确认"}`;
}