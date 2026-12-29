import { usageCategory, type UsageKnowledge } from "./usage-category.ts";

export const shortcuts = ["ChatGPT", "Claude", "Tkone", "广告投放", "物流", "OTA"] as const;
export type Shortcut = typeof shortcuts[number];

// Use scenario records, not passing mentions in a restriction or a different profile.
export function matchesShortcut(record: UsageKnowledge, shortcut: Shortcut) {
  // A legacy batch repeats an umbrella use_case (广告、采购或物流) on unrelated records.
  const text = [record.platform_or_merchant, record.statement].join(" ");
  switch (shortcut) {
    case "广告投放": return usageCategory(record) === "广告投放";
    case "物流": return usageCategory(record) === "物流配送" || /物流/.test(text);
    case "OTA": return /\bOTA\b/i.test(text);
    default: return text.toLowerCase().includes(shortcut.toLowerCase());
  }
}

export function cardLink(currentUrl: string, id: string) {
  const link = new URL("/", currentUrl);
  link.searchParams.set("card", id);
  return link.href;
}

export function linkedCard(currentUrl: string, cards: ReadonlyMap<string, unknown>) {
  const id = new URL(currentUrl).searchParams.get("card");
  return id && cards.has(id) ? id : "";
}

export const compareLimit = 3;
export function toggleCompared(ids: string[], id: string) {
  if (ids.includes(id)) return ids.filter(other => other !== id);
  return ids.length < compareLimit ? [...ids, id] : ids;
}
