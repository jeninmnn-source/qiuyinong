import { matchesShortcut, shortcuts } from "./desk-tools.ts";
import { deriveCardUsageTags, usageCategory, usageCategoryOrder, usageTagOrder, type UsageKnowledge } from "./usage-category.ts";

export type SearchableCard={internal_card_code?:string|null;display_name?:string|null;raw_card_header?:string|null;bin_6?:string|null;iin_8?:string|null;description?:string|null};
export type SearchableResearch={payment_network?:string|null;issuer_name?:string|null;issuer_country?:string|null;issuer_country_code?:string|null;card_type?:string|null;funding_type?:string|null;product_name?:string|null};

export const countryGroupDefinitions = [
  { key: "us", label: "美国卡" },
  { key: "uk", label: "英国卡" },
  { key: "hk", label: "香港卡" },
  { key: "sg", label: "新加坡卡" },
  { key: "other", label: "其他国家或地区" },
] as const;

const countryNames = {
  us: ["美国", "美卡", "unitedstates", "unitedstatesofamerica", "usa"],
  hk: ["中国香港", "香港", "港卡", "hongkong"],
  uk: ["英国", "英卡", "unitedkingdom", "greatbritain", "gb"],
  sg: ["新加坡", "新加坡共和国", "singapore"],
  cn: ["中国", "china"], jp: ["日本", "japan"], ca: ["加拿大", "canada"],
  au: ["澳大利亚", "澳洲", "australia"], eu: ["欧洲", "europe"],
  sa: ["沙特", "沙特阿拉伯", "saudiarabia"],
};
const countries = new Map(Object.entries(countryNames).flatMap(([key, names]) =>
  [key, ...names].map(name => [name, key] as const)));

function normalize(value?: string | null) {
  return (value ?? "").normalize("NFKC").toLowerCase().replace(/[\s._-]+/g, "");
}

// Country codes belong to issuer fields only: "US" must not match "USD" in a note.
function issuerCountry(facts?: SearchableResearch) {
  const names = (facts?.issuer_country ?? "").split("/").map(normalize);
  return names.map(name => countries.get(name)).find(Boolean)
    ?? countries.get(normalize(facts?.issuer_country_code));
}

export function cardCountryGroup(facts?: SearchableResearch) {
  const country = issuerCountry(facts);
  return countryGroupDefinitions.find(group => group.key === country)?.key ?? "other";
}

export function researchCountry(research?: SearchableResearch) {
  return research?.issuer_country?.trim() || "未提供/未分类";
}

const networks = new Map([["visa", "visa"], ["维萨", "visa"],
  ["mastercard", "mastercard"], ["万事达", "mastercard"]]);
const cardTypes = new Map([["信用卡", "credit"], ["信用", "credit"], ["credit", "credit"],
  ["借记卡", "debit"], ["借记", "debit"], ["debit", "debit"], ["预付卡", "prepaid"], ["prepaid", "prepaid"]]);

function terms(query: string) {
  return query.normalize("NFKC").toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\b(united states(?: of america)?|united kingdom|great britain|hong kong|saudi arabia|master card|chat gpt|tk one)\b/g, normalize)
    .replace(/\b(credit|debit|prepaid|visa) card\b/g, "$1")
    .replace(/\b(\d{4})\s+(\d{2,4})\b/g, "$1$2")
    .replace(/\b(bin|iin)[: ]+(\d+)/g, "$1$2")
    .replace(/(美国|英国|中国香港|香港|新加坡|美卡|英卡|港卡)卡?(?=信用卡|借记卡|万事达|维萨|广告|物流|[a-z])/g, "$1 ")
    .split(/[\s,/，、]+/).map(normalize).filter(Boolean);
}

function matchCardField(card: SearchableCard, facts: SearchableResearch | undefined, term: string) {
  const bare = term.replace(/(?:银行卡|卡片|卡)$/u, "");
  const country = countries.get(term) ?? countries.get(bare);
  if (country) return issuerCountry(facts) === country;
  if (term === "其他国家或地区") return cardCountryGroup(facts) === "other";
  const network = networks.get(bare);
  if (network) return normalize(facts?.payment_network).includes(network);
  const type = cardTypes.get(term) ?? cardTypes.get(bare);
  if (type) return normalize(facts?.card_type).includes(type);
  // Notes often name related cards. A specific code or BIN only selects its own profile.
  if (/^(?:bin|iin)?\d+$/.test(term)) {
    return contains([card.raw_card_header, card.bin_6, card.iin_8], term.replace(/^(bin|iin)/, ""));
  }
  if (/^[a-z]+\d[a-z\d]*\d$/.test(term)) {
    return contains([card.internal_card_code, card.display_name, card.raw_card_header], term);
  }
  return undefined;
}

function contains(values: (string | null | undefined)[], term: string) {
  return values.some(value => normalize(value).includes(term));
}

function profileContains(card: SearchableCard, facts: SearchableResearch | undefined, term: string) {
  return contains([card.internal_card_code, card.display_name, card.raw_card_header, card.bin_6, card.iin_8,
    facts?.issuer_name, facts?.payment_network, facts?.issuer_country, facts?.issuer_country_code,
    facts?.card_type, facts?.funding_type, facts?.product_name], term);
}

export function cardMatchesQuery(card: SearchableCard, facts: SearchableResearch | undefined, query: string) {
  return terms(query).every(term => matchCardField(card, facts, term) ??
    (profileContains(card, facts, term) || normalize(card.description).includes(term)));
}

type SearchNote = UsageKnowledge & { limitations?: string | null; country_or_region?: string | null };

export function matchesDeskQuery(card: SearchableCard, facts: SearchableResearch | undefined, query: string,
  notes: SearchNote[], tags: string[]): boolean {
  return terms(query).every(term => {
    const field = matchCardField(card, facts, term);
    if (field !== undefined) return field;
    const shortcut = shortcuts.find(name => normalize(name) === term);
    if (shortcut) return notes.some(note => matchesShortcut(note, shortcut));
    const tag = usageTagOrder.find(name => normalize(name) === term);
    // A single scene must not inherit tags from unrelated notes on the same card.
    if (tag) return (tags.length ? tags : deriveCardUsageTags("", notes)).includes(tag);
    if (profileContains(card, facts, term)) return true;
    // In the scene view, never borrow another scene's text from the card summary.
    if (tags.length && normalize(card.description).includes(term)) return true;
    const category = usageCategoryOrder.find(name => normalize(name) === term);
    return notes.some(note => category ? usageCategory(note) === category :
      contains([note.platform_or_merchant, note.statement, note.country_or_region, note.limitations,
        usageCategory(note), note.use_case], term));
  });
}
