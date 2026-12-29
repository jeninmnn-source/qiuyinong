import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { comparisonRows, comparisonScenarios, type CompareItem } from "../lib/comparison.ts";

type RecordRow = Record<string, string>;
const snapshot: Record<string, RecordRow[]> = JSON.parse(readFileSync(new URL("../public/bootstrap.json", import.meta.url), "utf8"));

function item(code: string): CompareItem {
  const card = snapshot.cards.find(c => c.internal_card_code === code)!;
  const match = (r: RecordRow) => r.card_profile_id === card.id;
  const terms = snapshot.internalAttributes.find(match);
  const facts = snapshot.research.find(match) ?? terms;
  return {
    id: card.id, code, header: card.raw_card_header, country: facts?.issuer_country ?? "",
    issuer: facts?.issuer_name ?? "", network: facts?.payment_network ?? "", type: facts?.card_type ?? "",
    fee: terms?.cross_border_fee ?? "", threeDS: terms?.three_ds_status ?? "", currencies: terms?.currencies ?? "",
    scenarios: snapshot.knowledge.filter(match).map(record => record.platform_or_merchant || ""),
  };
}

test("Tkone 对比合并共同空项，保留地区、场景与机构差异", () => {
  const items = ["E00", "E01", "S0000001"].map(item);
  const { visible, missing } = comparisonRows(items, true);
  assert.deepEqual(visible.map(([key]) => key), ["country", "scenarios", "issuer"]);
  assert.deepEqual(missing.map(([key]) => key).sort(), ["currencies", "fee", "threeDS"]);
  assert.ok(comparisonRows(items, false).visible.some(([key]) => key === "network"));
});

test("不能将未说明或截断视作免费；有费用但费率不详仍需显示", () => {
  const unknown = [item("P17"), item("P27")];
  assert.ok(comparisonRows(unknown, false).missing.some(([key]) => key === "fee"));
  for (const entry of [item("P66"), { ...unknown[0], fee: "免跨境交易费" }]) {
    assert.ok(comparisonRows([...unknown, entry], true).visible.some(([key]) => key === "fee"));
  }
});

test("场景去重且按选中关键词提前，顺序和重复项不产生差异", () => {
  const left = item("E01");
  const right = { ...left, scenarios: [...left.scenarios, "Tkone"].reverse() };
  assert.equal(comparisonScenarios(right.scenarios, "tkone")[0], "Tkone");
  assert.equal(comparisonRows([left, right], true).visible.length, 0);
  const warning = { ...right, status: "即将停用 · 待确认" };
  assert.deepEqual(comparisonRows([{ ...left, status: "使用中" }, warning], true).visible, [["status", "卡片状态"]]);
});
