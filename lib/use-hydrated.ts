"use client";

import { useSyncExternalStore } from "react";

type PersistApi = {
  hasHydrated: () => boolean;
  onFinishHydration: (listener: () => void) => () => void;
};

/** Zustand only attaches `persist` where storage exists, so it is missing during prerender. */
type PersistedStore = { persist?: PersistApi };

const noopUnsubscribe = () => {};

/** True once a persisted Zustand store has loaded its saved state from localStorage. */
export const useHydrated = (store: PersistedStore) =>
  useSyncExternalStore(
    (listener) => store.persist?.onFinishHydration(listener) ?? noopUnsubscribe,
    () => store.persist?.hasHydrated() ?? false,
    () => false,
  );
