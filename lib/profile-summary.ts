import { assertNoSensitivePaymentData } from "../core/input.ts";
import { crossBorderNote, feeLabels, feePlaceholder } from "./card-fees.ts";
import type { CompareItem } from "./comparison.ts";

type NoticeSource = { platform_or_merchant?: string | null; statement?: string | null; status?: string; limitations?: string | null };

// A warning is a display annotation, never a replacement for the underlying record.
export function profileNotice(card: {status: string; description?: string | null}, notes: NoticeSource[]) {
  const retirement = /(?:即将|计划|拟|待)(?:弃用|停用|下线|停发)/;
  if (card.status === "active" && (retirement.test(card.description ?? "") ||
      notes.some(note => retirement.test(note.platform_or_merchant ?? "") || retirement.test(note.statement ?? "")))) {
    return { label: "即将停用 · 待确认", reason: "资料提到即将弃用，档案仍标为使用中。请先向发卡方确认当前是否可用。" };
  }
  if (notes.some(note => note.status === "conflicting" && /国家|地区|卡”冲突/.test(note.limitations ?? ""))) {
    return { label: "地区待确认", reason: "发卡地区的查询结果与内部资料不一致。请先核实卡头及发卡地区，勿仅凭分类判断。" };
  }
  if (["conflicting", "manual_review", "outdated"].includes(card.status) ||
      notes.some(note => note.status === "conflicting")) {
    return { label: "待确认", reason: "档案中有待核实的资料，请先确认当前状态。" };
  }
}

function publicText(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  try {
    assertNoSensitivePaymentData(clean.replace(/[\s-]+/g, ""));
    return clean;
  } catch {
    return "";
  }
}

// Share only the public summary, excluding the raw description, private notes and usage claims.
export function profileSummary(item: CompareItem, contact: string, highlight?: string) {
  const header = /^(?:[a-z]{1,6})?(?:\d{4}|\d{6}|\d{8})$/i.test(item.header) ? item.header : "未提供";
  const country = item.status === "地区待确认" ? "待确认（来源不一致）" : item.country.split("/").at(-1) || "待确认";
  const network = /mastercard/i.test(item.network) ? "Mastercard" : /visa/i.test(item.network) ? "Visa" : "待确认";
  const feeNote = publicText(crossBorderNote(item.fee));
  const names = [...new Set([highlight, ...item.scenarios]
    .filter((s): s is string => !!s && !/待弃用|即将停用/.test(s)).map(publicText).filter(Boolean))];
  const scenarios = names.slice(0, 5).join("、") + (names.length > 5 ? "等" : "");
  return [
    "秋天出海｜卡片资料",
    "卡片编号：" + (publicText(item.code) || "未提供"),
    "卡头：" + header,
    "发卡地区：" + (publicText(country) || "待确认"),
    "卡组织：" + network,
    item.status && item.status !== "使用中" ? "状态：" + item.status : "",
    "使用场景：" + (scenarios || "待确认"),
    `费用明细（${feeLabels.length} 项）：${feePlaceholder}`,
    feeNote && "跨境手续费说明：" + feeNote,
    item.restrictions && item.restrictions !== "不限制" ? "开放主体：" + publicText(item.restrictions) : "",
    "实际可用性与费用以发卡方及平台规则为准。",
    "合规开卡联系：微信 " + contact,
  ].filter(Boolean).join("\n");
}
