"use client";

import type { ReactNode } from "react";
import { useLinkStatus } from "next/link";
import { LoaderCircle } from "lucide-react";

/**
 * Put inside a <Link>: shows `pending` with a spinner the moment the link is clicked and until
 * the new page is on screen, so a slow phone never looks frozen and nobody taps twice.
 */
export const LinkPending = ({ children, pending }: { children: ReactNode; pending: ReactNode }) => {
  const { pending: isPending } = useLinkStatus();
  return isPending ? (
    <span className="inline-flex items-center gap-2" aria-live="polite">
      <LoaderCircle className="size-4 animate-spin" /> {pending}
    </span>
  ) : (
    <span className="inline-flex items-center gap-2">{children}</span>
  );
};
