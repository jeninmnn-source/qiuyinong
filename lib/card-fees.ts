// No prices have been supplied. A condition in the source isn't a quoted rate.
export const feeLabels = [
  "开卡费",
  "消费手续费",
  "退款手续费",
  "跨境手续费",
  "提现费",
  "外汇兑换费（FX）",
  "授权手续费（刷卡单笔手续费）",
  "交易撤销手续费",
  "绑卡验证费",
  "交易拒绝费（Decline）",
] as const;

export const feePlaceholder = "未提供，不代表免费";

export function crossBorderNote(raw?: string | null): string {
  const note = raw?.trim() ?? "";
  return /未说明|截断|无法确认|^(未提供|未收录|待确认|未知)(，不代表免费)?$/.test(note) ? "" : note;
}
