export type SearchableCard={internal_card_code?:string|null;display_name?:string|null;raw_card_header?:string|null;bin_6?:string|null;iin_8?:string|null;description?:string|null};
export type SearchableResearch={payment_network?:string|null;issuer_name?:string|null;issuer_country?:string|null;issuer_country_code?:string|null;card_type?:string|null;funding_type?:string|null;product_name?:string|null};

const countryAliases:Record<string,string[]>={
  "美国":["美国","unitedstates","usa","us"],
  "中国香港":["中国香港","香港","hongkong","hk"],
  "英国":["英国","unitedkingdom","uk","greatbritain"],
  "新加坡":["新加坡","singapore","sg"],
  "中国":["中国","china","cn"],
  "日本":["日本","japan","jp"],
  "加拿大":["加拿大","canada","ca"],
  "澳大利亚":["澳大利亚","澳洲","australia","au"],
  "欧洲":["欧洲","europe","eu"]
};

function normalize(value:unknown){return String(value??"").toLowerCase().replace(/银行卡|信用卡|借记卡|预付卡|卡片/g,"").replace(/[\s/_.-]+/g,"")}

export function cardMatchesQuery(card:SearchableCard,research:SearchableResearch|undefined,query:string){
  const needle=normalize(query).replace(/卡$/u,"");
  if(!needle)return true;
  const haystack=normalize([card.internal_card_code,card.display_name,card.raw_card_header,card.bin_6,card.iin_8,card.description,research?.payment_network,research?.issuer_name,research?.issuer_country,research?.issuer_country_code,research?.card_type,research?.funding_type,research?.product_name].join(" "));
  if(haystack.includes(needle))return true;
  const aliases=Object.entries(countryAliases).find(([label,values])=>normalize(label)===needle||values.some(value=>normalize(value)===needle))?.[1]||[];
  return aliases.some(alias=>haystack.includes(normalize(alias)));
}

export function researchCountry(research:SearchableResearch|undefined){return research?.issuer_country?.trim()||"未提供/未分类"}
export const countryGroupDefinitions=[
  {key:"us",label:"美卡"},
  {key:"uk",label:"英国卡"},
  {key:"hk",label:"香港卡"},
  {key:"sg",label:"新加坡卡"},
  {key:"ca",label:"加拿大卡"},
  {key:"other",label:"其他国家或地区"}
] as const;

export function cardCountryGroup(research:SearchableResearch|undefined){const value=normalize(research?.issuer_country);if(value.includes("unitedstates")||value.includes("美国"))return"us";if(value.includes("unitedkingdom")||value.includes("英国"))return"uk";if(value.includes("hongkong")||value.includes("中国香港")||value.includes("香港"))return"hk";if(value.includes("singapore")||value.includes("新加坡"))return"sg";if(value.includes("canada")||value.includes("加拿大"))return"ca";return"other"}