import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cardLink, linkedCard, matchesShortcut, shortcuts, toggleCompared } from "../lib/desk-tools.ts";
import { deriveCardUsageTags, type UsageKnowledge } from "../lib/usage-category.ts";

const snapshot = JSON.parse(readFileSync(new URL("../public/bootstrap.json", import.meta.url), "utf8")) as {
  cards: {id:string;internal_card_code:string}[];
  knowledge: (UsageKnowledge & {card_profile_id:string})[];
};
const cards = new Map(snapshot.cards.map(card => [card.id, card]));

test("同名 P38 的独立链接按 ID 还原，只保留当前域名和卡片参数", () => {
  const pair = snapshot.cards.filter(card => card.internal_card_code === "P38");
  assert.equal(pair.length, 2);
  for (const origin of ["http://127.0.0.1:4232", "https://vcc.poylink.xyz"]) {
    for (const {id} of pair) {
      const url = cardLink(origin + "/?q=private#obsolete", id);
      assert.equal(url, origin + "/?card=" + id);
      assert.equal(linkedCard(url, cards), id);
    }
    assert.equal(linkedCard(origin + "/?card=P38", cards), "");
  }
});

test("跨地区加入对比，限制三张，可移除并补选", () => {
  const ids = ["card-p38-4288", "card-p38-4938", "card-s0000001", "card-e00"];
  const selected = ids.reduce(toggleCompared, [] as string[]);
  assert.deepEqual(selected, ids.slice(0, 3));
  assert.deepEqual(toggleCompared(toggleCompared(selected, ids[0]), ids[3]), ids.slice(1));
});

test("六个常用场景均有收录，不把通用批次描述误作物流场景", () => {
  for (const name of shortcuts) {
    assert.ok(snapshot.knowledge.some(record => matchesShortcut(record, name)), name);
  }
  const tkone = snapshot.knowledge.filter(k => matchesShortcut(k, "Tkone"));
  assert.deepEqual(tkone.map(k => k.card_profile_id).sort(), ["card-e00", "card-e01", "card-s0000001"]);
  for (const {card_profile_id: id} of tkone) {
    const tags = deriveCardUsageTags(cards.get(id)!.internal_card_code, snapshot.knowledge.filter(k => k.card_profile_id === id));
    assert.ok(tags.includes("Tkone") && !tags.includes("未分类"));
  }
  const mixed = { platform_or_merchant: "广告投放与物流" };
  assert.ok(matchesShortcut(mixed, "物流") && matchesShortcut(mixed, "广告投放"));
  assert.equal(matchesShortcut({ platform_or_merchant: "Claude", use_case: "广告、采购或物流支付" }, "物流"), false);
});
