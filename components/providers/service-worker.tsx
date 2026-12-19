"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker in production builds only. In development it would
 * cache stale pages and fight hot reload.
 */
export const ServiceWorker = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error: unknown) => console.warn("Service worker not registered", error));
  }, []);

  return null;
};
