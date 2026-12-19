import Link from "next/link";

const SUGGESTIONS = [
  { href: "/fest", label: "Fest Desk", emoji: "🎪" },
  { href: "/treat", label: "Treat Planner", emoji: "🎉" },
  { href: "/scene", label: "Scene-to-Plate", emoji: "🎬" },
];

export default function NotFound() {
  return (
    <section className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-6xl" aria-hidden>
        🛵
      </p>
      <h1 className="mt-4 text-2xl font-extrabold">This page took a wrong turn</h1>
      <p className="mt-2 text-ink-muted">The link may be old, or the page never existed.</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-strong px-5 text-sm font-bold text-white"
      >
        Back to Swiggy Campus
      </Link>
      <ul className="mt-8 flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((entry) => (
          <li key={entry.href}>
            <Link
              href={entry.href}
              className="inline-flex rounded-pill px-3 py-1.5 text-sm font-semibold ring-1 ring-line hover:bg-surface-muted"
            >
              <span aria-hidden>{entry.emoji}</span>&nbsp;{entry.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
