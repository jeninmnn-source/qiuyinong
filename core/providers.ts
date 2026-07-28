import { sanitizeExternalPayload } from "./input.ts";
import { bilingualValue } from "./translation.ts";
import type { HandyWebCapture, ProviderRecord } from "./types.ts";

export const HANDY_WEB_SOURCE = {
  name: "HandyAPI BIN List",
  url: "https://www.handyapi.com/bin-list",
  type: "interactive_webpage",
  grade: "C" as const,
};

const clean=(value:unknown)=>value===null||value===undefined||String(value).trim()===""?null:String(value).trim();

export function normalizeHandyWebCapture(capture:HandyWebCapture):ProviderRecord{
  if(!/^\d{6}(?:\d{2})?$/.test(capture.bin))throw new Error("HandyAPI 网页查询结果必须对应 6 位或 8 位 BIN/IIN");
  const capturedAt=new Date(capture.capturedAt);
  if(Number.isNaN(capturedAt.getTime()))throw new Error("HandyAPI 网页查询时间无效");
  const raw={
    Scheme:clean(capture.scheme),Type:clean(capture.type),Tier:clean(capture.tier),
    "Issuer/Bank":clean(capture.issuer),Country:clean(capture.country),
    "Country Code":clean(capture.countryCode),Luhn:capture.luhn??null,
    ...(capture.otherAttributes||{}),
  };
  return{
    providerId:"handyapi-web",
    queriedBin:capture.bin,
    queryLength:capture.bin.length as 6|8,
    source:{...HANDY_WEB_SOURCE,url:capture.pageUrl||HANDY_WEB_SOURCE.url,retrievedAt:capturedAt.toISOString()},
    fields:{
      payment_network:bilingualValue("payment_network",clean(capture.scheme),capture.translations?.scheme),
      card_type:bilingualValue("card_type",clean(capture.type),capture.translations?.type),
      product_name:bilingualValue("product_name",clean(capture.tier),capture.translations?.tier),
      issuer_name:bilingualValue("issuer_name",clean(capture.issuer),capture.translations?.issuer),
      issuer_country:bilingualValue("issuer_country",clean(capture.country),capture.translations?.country),
      issuer_country_code:bilingualValue("issuer_country_code",clean(capture.countryCode),capture.translations?.countryCode),
    },
    rawSummary:sanitizeExternalPayload(raw),
    confidence:65,
  };
}

export const providerDocs={handyapiWeb:HANDY_WEB_SOURCE.url};