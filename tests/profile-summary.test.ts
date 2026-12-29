import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { profileNotice, profileSummary } from "../lib/profile-summary.ts";
import { feeLabels } from "../lib/card-fees.ts";
import type { CompareItem } from "../lib/comparison.ts";

const example: CompareItem = {
  id: "card-s0000001", code: "S0000001", header: "MCSG53317138", country: "Singapore/新加坡",
  network: "MASTERCARD/万事达", issuer: "not for export", type: "CREDIT/信用卡",
  scenarios: ["Tkone", "Tkone"], currencies: "", threeDS: "", fee: "",
};

test("只给资料中存在风险信号的档案显示提醒，保留原状态", () => {
  const snapshot = JSON.parse(readFileSync(new URL("../public/bootstrap.json", import.meta.url), "utf8")) as {
    cards: {id:string; status:string; description:string}[];
    knowledge: {card_profile_id:string; statement:string; platform_or_merchant:string; status:string; limitations:string}[];
  };
  const flagged = snapshot.cards.flatMap(card => {
    const notice = profileNotice(card, snapshot.knowledge.filter(item => item.card_profile_id === card.id));
    return notice ? [[card.id, notice.label, card.status]] : [];
  });
  assert.deepEqual(flagged.sort(), [
    ["card-p17", "即将停用 · 待确认", "active"],
    ["card-p22", "地区待确认", "active"],
    ["card-p27", "地区待确认", "active"],
  ]);
  assert.match(profileSummary({...example, status:"地区待确认"}, "qiutianchuhai"), /发卡地区：待确认（来源不一致）/);
  assert.equal(profileNotice({ status:"active" }, [{ platform_or_merchant:"待弃用" }])?.label, "即将停用 · 待确认");
  assert.equal(profileNotice({ status:"active" }, [{ status:"conflicting" }])?.label, "待确认");
});

test("费用明细从开卡费开始，十个收费项目不重复", () => {
  assert.equal(feeLabels[0], "开卡费");
  assert.equal(feeLabels.length, 10);
  assert.equal(new Set(feeLabels).size, 10);
});

test("资料复制仅含展示字段，去重并标明未知费用，不传出备注或完整卡号", () => {
  const message = profileSummary(example, "qiutianchuhai");
  for (const item of ["S0000001", "MCSG53317138", "新加坡", "Mastercard", "使用场景：Tkone", "费用明细（10 项）：未提供，不代表免费", "微信 qiutianchuhai"]) {
    assert.ok(message.includes(item));
  }
  assert.equal(message.match(/Tkone/g)?.length, 1);
  assert.doesNotMatch(message, /not for export|card-s0000001/);
  const invalid = profileSummary({...example, header: "1".repeat(16), scenarios: ["待弃用"], status: "即将停用 · 待确认"}, "qiutianchuhai");
  assert.match(invalid, /卡头：未提供/);
  assert.match(invalid, /状态：即将停用 · 待确认/);
  assert.doesNotMatch(invalid, /待弃用|\d{13,}/);
});

test("复制优先展示目标场景，明确区分截断的描述与已知有费", () => {
  const msg = (fee:string) => profileSummary({...example, scenarios:["OTA","广告","物流","ChatGPT","Claude","Tkone"],fee},"qiutianchuhai","Tkone");
  for (const raw of ["", "图片未说明，不代表无费用", "图片仅显示“无跨境手…”且截断，无法确认", "交易说明 " + "1".repeat(16)]) {
    const summary = msg(raw);
    assert.equal(summary.match(/未提供，不代表免费/g)?.length, 1);
    assert.doesNotMatch(summary, /跨境手续费说明|图片|交易说明|\d{13,}/);
  }
  assert.match(msg("非美地区交易有跨境交易手续费，费率未提供"), /费用明细（10 项）：未提供，不代表免费\n跨境手续费说明：非美地区交易有跨境交易手续费，费率未提供/);
  assert.match(msg(""), /使用场景：Tkone、OTA/);
});
