import assert from "node:assert/strict";
import test from "node:test";
import { createShelfStore, decodeShelf, shelfKey } from "../lib/card-shelf.ts";

const hk = "card-p38-4938", us = "card-p38-4288";
const ids = [hk, us, ...Array.from({ length: 14 }, (_, i) => "card-" + i)];
const catalog = new Map(ids.map(id => [id, { privateNote: "not for storage" }]));

function memory() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => { items.set(key, value); },
  };
}

test("收藏只保存有效 ID，同名 P38 可分别收藏、移除，重新打开仍可恢复", () => {
  const storage = memory();
  const first = createShelfStore(() => storage);
  for (const id of [...ids, "bad-id", hk]) first.update(catalog, { type: "toggle", id });
  const expected = { favorites: ids.slice(1).reverse(), recent: [] };
  assert.equal(storage.getItem(shelfKey), JSON.stringify(expected));
  const next = createShelfStore(() => storage);
  next.refresh();
  assert.deepEqual(decodeShelf(next.getSnapshot().raw, catalog), expected);
});

test("最近浏览最多 12 条，重访置顶不重复，清除时保留收藏", () => {
  const storage = memory();
  const store = createShelfStore(() => storage);
  store.update(catalog, { type: "toggle", id: us });
  for (const id of [...ids, ids[5], ids[5]]) store.update(catalog, { type: "visit", id });
  const recent = [ids[5], ...ids.slice(-12).reverse().filter(id => id !== ids[5])];
  assert.deepEqual(decodeShelf(store.getSnapshot().raw, catalog), { favorites: [us], recent });
  store.update(catalog, { type: "clearRecent" });
  assert.deepEqual(decodeShelf(storage.getItem(shelfKey), catalog), { favorites: [us], recent: [] });
});

test("忽略损坏 JSON、非数组、重复和失效 ID", () => {
  for (const raw of ["{", "null", '{"favorites":false,"recent":"x"}']) {
    assert.deepEqual(decodeShelf(raw, catalog), { favorites: [], recent: [] });
  }
  const raw = JSON.stringify({ favorites: [null, hk, {}, hk, "unknown"], recent: [...ids, us] });
  assert.deepEqual(decodeShelf(raw, catalog), { favorites: [hk], recent: ids.slice(0, 12) });
});

test("另一标签页更新后可刷新，连续操作不覆盖其他标签页的收藏", () => {
  const storage = memory();
  const first = createShelfStore(() => storage), second = createShelfStore(() => storage);
  let calls = 0;
  const detach = first.subscribe(() => { calls++; });
  first.update(catalog, { type: "toggle", id: us });
  second.update(catalog, { type: "visit", id: hk });
  first.refresh();
  first.refresh();
  assert.deepEqual(decodeShelf(first.getSnapshot().raw, catalog), { favorites: [us], recent: [hk] });
  detach();
  first.update(catalog, { type: "clearRecent" });
  assert.equal(calls, 2);
});

test("读取被拒绝或空间耗尽时降级为本次浏览，不丢失已读资料", () => {
  const blocked = createShelfStore(() => { throw new Error("blocked"); });
  blocked.update(catalog, { type: "visit", id: hk });
  assert.equal(blocked.getSnapshot().temporary, true);
  assert.deepEqual(decodeShelf(blocked.getSnapshot().raw, catalog).recent, [hk]);
  const full = createShelfStore(() => ({
    getItem: () => JSON.stringify({ favorites: [us] }),
    setItem: () => { throw new Error("full"); },
  }));
  full.update(catalog, { type: "visit", id: hk });
  full.refresh();
  assert.equal(full.getSnapshot().temporary, true);
  assert.deepEqual(decodeShelf(full.getSnapshot().raw, catalog), { favorites: [us], recent: [hk] });
});
