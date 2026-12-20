"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

/** Give up on the bar if a page somehow never arrives, so it can't hang on screen. */
const GIVE_UP_MS = 10_000;

/** Is this click a plain left click on a link to another page of this site? */
const internalNavigationTarget = (event: MouseEvent) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return undefined;
  }
  if (!(event.target instanceof Element)) return undefined;
  const anchor = event.target.closest("a");
  if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return undefined;
  const url = new URL(anchor.href, window.location.href);
  if (url.origin !== window.location.origin) return undefined;
  if (url.pathname === window.location.pathname) return undefined;
  return url;
};

/**
 * A thin brand-coloured bar at the top that starts the moment a link is clicked and finishes
 * when the new page is on screen. It answers "did my click work?" on slow phones and networks,
 * so nobody taps twice.
 */
export const NavigationProgress = () => {
  const pathname = usePathname();
  // The page the click left from; the bar shows until the path differs from it.
  const [leftFrom, setLeftFrom] = useState<string>();
  const isLoading = leftFrom !== undefined && leftFrom === pathname;

  useEffect(() => {
    let giveUp: ReturnType<typeof setTimeout> | undefined;
    const onClick = (event: MouseEvent) => {
      if (!internalNavigationTarget(event)) return;
      setLeftFrom(window.location.pathname);
      clearTimeout(giveUp);
      giveUp = setTimeout(() => setLeftFrom(undefined), GIVE_UP_MS);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      clearTimeout(giveUp);
    };
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key={leftFrom}
          role="progressbar"
          aria-label="Loading page"
          className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left bg-brand shadow-[0_0_8px_#ff5200]"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 2.5, ease: [0.1, 0.8, 0.2, 1] } }}
          exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.3 } }}
        />
      )}
    </AnimatePresence>
  );
};
