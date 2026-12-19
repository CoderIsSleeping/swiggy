"use client";

import { useEffect } from "react";
import { useCampus } from "@/lib/store/campus";
import { useCart } from "@/lib/store/cart";
import { useFest } from "@/lib/store/fest";
import { useTreats } from "@/lib/store/treat";
import { useDemo } from "@/lib/store/demo";

/**
 * Stores use skipHydration so the server HTML and the first client render match.
 * Saved state from localStorage is loaded once, right after the first paint.
 */
export const StoreHydrator = () => {
  useEffect(() => {
    void useCart.persist.rehydrate();
    void useCampus.persist.rehydrate();
    void useFest.persist.rehydrate();
    void useTreats.persist.rehydrate();
    void useDemo.persist.rehydrate();
  }, []);

  return null;
};
