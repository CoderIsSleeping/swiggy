"use client";

import { useEffect, useSyncExternalStore } from "react";

type PersistApi = {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
  rehydrate: () => Promise<void> | void;
};

/** Zustand only attaches `persist` where storage exists, so it is missing during prerender. */
type PersistedStore = { persist?: PersistApi };

const noopUnsubscribe = () => {};

/**
 * True once a persisted Zustand store has loaded its saved state from localStorage.
 * If nothing has loaded it yet (for example, hot reload re-created the store module after
 * StoreHydrator already ran), it loads it, so a page can never get stuck on its skeleton.
 */
export const useHydrated = (store: PersistedStore) => {
  const isHydrated = useSyncExternalStore(
    (listener) => store.persist?.onFinishHydration(listener) ?? noopUnsubscribe,
    () => store.persist?.hasHydrated() ?? false,
    () => false,
  );

  useEffect(() => {
    if (store.persist && !store.persist.hasHydrated()) void store.persist.rehydrate();
  }, [store]);

  return isHydrated;
};
