export const shelfKey = "qiutianchuhai.vcc.card-shelf.v1";
const recentLimit = 12;
type Catalog = ReadonlyMap<string, unknown>;
type Action = { type: "toggle" | "visit"; id: string } | { type: "clearRecent" };
type ShelfStorage = Pick<Storage, "getItem" | "setItem">;

// IDs, never display names, identify cards: the two P38 entries are distinct.
export function decodeShelf(raw: string | null, catalog: Catalog) {
  function validIds(values: unknown): string[] {
    if (!Array.isArray(values)) return [];
    const ids = values.filter((id): id is string => typeof id === "string" && catalog.has(id));
    return [...new Set(ids)];
  }
  try {
    const value = raw && JSON.parse(raw);
    return {
      favorites: validIds(value?.favorites),
      recent: validIds(value?.recent).slice(0, recentLimit),
    };
  } catch {
    return { favorites: [], recent: [] };
  }
}

export const emptyShelfSnapshot = { raw: null as string | null, temporary: false };

// Keep the last readable snapshot in this tab if storage is blocked or full.
export function createShelfStore(storage: () => ShelfStorage) {
  let snapshot = emptyShelfSnapshot;
  const listeners = new Set<() => void>();

  function publish(raw: string | null, temporary: boolean) {
    if (raw === snapshot.raw && temporary === snapshot.temporary) return;
    snapshot = { raw, temporary };
    listeners.forEach(notify => notify());
  }

  function refresh() {
    if (snapshot.temporary) return;
    let raw;
    try {
      raw = storage().getItem(shelfKey);
    } catch {
      publish(snapshot.raw, true);
      return;
    }
    publish(raw, false);
  }

  function update(catalog: Catalog, action: Action) {
    if (action.type !== "clearRecent" && !catalog.has(action.id)) return;
    // Read again in case the other tab's storage event has not arrived yet.
    refresh();
    const shelf = decodeShelf(snapshot.raw, catalog);
    if (action.type === "toggle") {
      const { favorites } = shelf;
      shelf.favorites = favorites.includes(action.id)
        ? favorites.filter(id => id !== action.id)
        : [action.id, ...favorites];
    } else if (action.type === "visit") {
      shelf.recent = [action.id, ...shelf.recent.filter(id => id !== action.id)].slice(0, recentLimit);
    } else {
      shelf.recent = [];
    }
    const raw = JSON.stringify(shelf);
    if (raw === snapshot.raw) return;
    let temporary = snapshot.temporary;
    if (!temporary) {
      try {
        storage().setItem(shelfKey, raw);
      } catch {
        temporary = true;
      }
    }
    publish(raw, temporary);
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(notify: () => void) {
      listeners.add(notify);
      refresh();
      return () => listeners.delete(notify);
    },
    refresh,
    update,
  };
}
