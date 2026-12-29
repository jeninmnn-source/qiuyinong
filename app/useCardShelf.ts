"use client";

import { useMemo, useSyncExternalStore } from "react";
import { createShelfStore, decodeShelf, emptyShelfSnapshot, shelfKey } from "../lib/card-shelf";

const shelf = createShelfStore(() => window.localStorage);

function subscribe(notify: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === shelfKey || event.key === null) shelf.refresh();
  }
  window.addEventListener("storage", sync);
  const detach = shelf.subscribe(notify);
  return () => {
    detach();
    window.removeEventListener("storage", sync);
  };
}

export function useCardShelf(cardById: ReadonlyMap<string, unknown>) {
  const { raw, temporary } = useSyncExternalStore(subscribe, shelf.getSnapshot, () => emptyShelfSnapshot);
  const lists = useMemo(() => decodeShelf(raw, cardById), [raw, cardById]);
  const actions = useMemo(() => ({
    toggleFavorite: (id: string) => shelf.update(cardById, { type: "toggle", id }),
    remember: (id: string) => shelf.update(cardById, { type: "visit", id }),
    clearRecent: () => shelf.update(cardById, { type: "clearRecent" }),
  }), [cardById]);
  return { ...lists, ...actions, temporary };
}
