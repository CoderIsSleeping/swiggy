"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** The site origin on the client (for share links and QR codes); empty during prerender. */
export const useOrigin = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
