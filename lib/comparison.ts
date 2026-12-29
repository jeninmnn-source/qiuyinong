import { crossBorderNote } from "./card-fees.ts";

export type CompareItem = {
  id: string;
  code: string;
  header: string;
  country: string;
  network: string;
  issuer: string;
  type: string;
  currencies: string;
  threeDS: string;
  fee: string;
  scenarios: string[];
  restrictions?: string;
  status?: string;
};

const fields = [
  ["country", "国家 / 地区"],
  ["fee", "跨境手续费"],
  ["restrictions", "开放主体"],
  ["status", "卡片状态"],
  ["scenarios", "收录场景"],
  ["currencies", "账单币种"],
  ["threeDS", "3DS"],
  ["network", "卡组织"],
  ["type", "卡片类型"],
  ["issuer", "发卡机构"],
] as const;

type Field = typeof fields[number][0];

export function comparisonScenarios(scenarios: string[], shortcut?: string) {
  const unique = [...new Set(scenarios.map(name => name.trim()).filter(Boolean))];
  if (!shortcut) return unique;
  const priority = (name: string) => Number(name.toLowerCase().includes(shortcut.toLowerCase()));
  return unique.sort((a, b) => priority(b) - priority(a));
}

function comparable(key: Field, raw: string | string[] | undefined) {
  if (Array.isArray(raw)) return comparisonScenarios(raw).sort().join("\n");
  const value = raw?.trim() ?? "";
  if (key === "status") return value;
  if (/^(未提供|未收录|未说明|无法确认|待确认|未知)$/.test(value)) return "";
  // Do not suppress known fees whose *rate* is missing or partially listed currencies.
  if (key === "fee") return crossBorderNote(value);
  if (key === "restrictions" && /^仅显示.*图片截断/.test(value)) return "";
  return value;
}

export function comparisonRows(items: CompareItem[], differencesOnly: boolean) {
  const visible: (typeof fields[number])[] = [];
  const missing: (typeof fields[number])[] = [];
  for (const field of fields) {
    const [key] = field;
    if (items.every(item => item[key] === undefined)) continue;
    const values = new Set(items.map(item => comparable(key, item[key])));
    if (values.size === 1 && values.has("")) missing.push(field);
    else if (!differencesOnly || values.size > 1) visible.push(field);
  }
  return { visible, missing };
}
