"use client";

import { useEffect } from "react";
import Link from "next/link";

/** Catches a crash in any page so the demo shows a way back instead of a blank screen. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto max-w-md px-4 py-24 text-center" role="alert">
      <p className="text-6xl" aria-hidden>
        🍳
      </p>
      <h1 className="mt-4 text-2xl font-extrabold">Something burnt in the kitchen</h1>
      <p className="mt-2 text-ink-muted">
        This page hit an error. Try again, or go back home. Your cart and plans are saved.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-11 items-center rounded-xl bg-brand-strong px-5 text-sm font-bold text-white"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl px-5 text-sm font-bold ring-1 ring-line hover:bg-surface-muted"
        >
          Go home
        </Link>
      </div>
    </section>
  );
}
