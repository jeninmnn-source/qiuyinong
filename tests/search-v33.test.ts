import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  cardCountryGroup, cardMatchesQuery, matchesDeskQuery, type SearchableCard, type SearchableResearch,
} from "../lib/card-search.ts";
import { deriveCardUsageTags, type UsageKnowledge } from "../lib/usage-category.ts";
import { matchesShortcut, shortcuts } from "../lib/desk-tools.ts";

type Card = SearchableCard & { id: string; internal_card_code: string };
type Fact = SearchableResearch & { card_profile_id: string };
const data = JSON.parse(readFileSync(new URL("../public/bootstrap.json", import.meta.url), "utf8")) as {
  cards: Card[];
  research: Fact[];
  internalAttributes: Fact[];
  knowledge: (UsageKnowledge & { id: string; card_profile_id: string })[];
};
const catalog = data.cards.map(card => {
  const facts = [...data.research, ...data.internalAttributes].find(item => item.card_profile_id === card.id);
  const notes = data.knowledge.filter(item => item.card_profile_id === card.id);
  return { card, facts, notes, tags: deriveCardUsageTags(card.internal_card_code, notes) };
});
function search(query: string) {
  return catalog.filter(({card, facts, notes, tags}) => matchesDeskQuery(card, facts, query, notes, tags))
    .map(({card}) => card.id);
}

test("地区检索与侧栏逐卡一致；美国简称不能匹配币种、商标局或广告地区", () => {
  for (const [query, country, count] of [
    ["美国卡", "us", 19], ["香港卡", "hk", 13], ["英国卡", "uk", 12], ["新加坡卡", "sg", 2],
  ] as const) {
    const ids = catalog.filter(({facts}) => cardCountryGroup(facts) === country).map(({card}) => card.id);
    assert.equal(ids.length, count);
    assert.deepEqual(search(query), ids);
    assert.deepEqual(search(country.toUpperCase()), ids);
  }
  assert.deepEqual(search("美卡"), search("United States"));
  assert.equal(cardMatchesQuery({description: "USD 美国商标局"}, {issuer_country: "Hong Kong/中国香港"}, "US"), false);
  assert.equal(matchesDeskQuery({}, {}, "美国卡", [{statement: "美国卡限制"}], []), false);
  assert.deepEqual(search("香港卡"), search("Hong  Kong"));
});

test("信用卡和卡组织只按结构化资料匹配，缺失资料不能推断为信用卡", () => {
  assert.equal(search("信用卡").length, 28);
  assert.equal(search("借记卡").length, 4);
  assert.equal(search("维萨").length, 18);
  assert.equal(search("万事达卡").length, 27);
  assert.deepEqual(search("Credit Card"), search("信用卡"));
  assert.equal(cardMatchesQuery({description: "VISA 信用卡"}, undefined, "信用卡"), false);
  assert.equal(cardMatchesQuery({description: "VISA 信用卡"}, undefined, "visa"), false);
  assert.equal(search("  ").length, data.cards.length);
});

test("组合搜索按交集筛选，兼容大小写、紧连的地区名以及带分隔的卡头", () => {
  assert.equal(search("美国 Claude").length, 8);
  assert.deepEqual(search("  cLaUdE   美国卡  "), search("美国Claude"));
  assert.equal(search("英国 Mastercard").length, 11);
  assert.deepEqual(search("英国 Mastercard"), search("UK Master Card"));
  assert.equal(search("香港 广告").length, 9);
  assert.deepEqual(search("P38 4938"), ["card-p38-4938"]);
  assert.deepEqual(search("4288 ｐ３８"), ["card-p38-4288"]);
  assert.deepEqual(search("MCSG 5331 7138"), ["card-s0000001"]);
  assert.deepEqual(search("IIN：53317138"), ["card-s0000001"]);
  assert.deepEqual(search("P57"), ["card-p57"]);
  assert.deepEqual(search("美国 Tkone"), []);
});

test("六个快捷场景的搜索与按钮逐条一致，单场景不继承其他用途和批次备注", () => {
  for (const name of shortcuts) {
    const expected = catalog.filter(({notes}) => notes.some(note => matchesShortcut(note, name)));
    assert.deepEqual(search(name), expected.map(({card}) => card.id));
    for (const {card, facts, notes} of catalog) {
      for (const item of notes) {
        assert.equal(matchesDeskQuery(card, facts, name, [item], []), matchesShortcut(item, name), item.id);
      }
    }
  }
  const shipping = [{platform_or_merchant: "FedEx", use_case: "广告、采购或物流支付"}];
  assert.equal(matchesDeskQuery({description: "Google Ads"}, {}, "广告", shipping, []), false);
  assert.equal(matchesDeskQuery({description: "Google Ads"}, {}, "Google Ads", shipping, []), false);
  assert.equal(matchesDeskQuery({internal_card_code: "E37"}, {}, "AI", shipping, []), false);
});
