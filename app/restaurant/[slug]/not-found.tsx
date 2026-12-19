import Link from "next/link";

export default function RestaurantNotFound() {
  return (
    <section className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-6xl" aria-hidden>
        🍽️
      </p>
      <h1 className="mt-4 text-2xl font-extrabold">This restaurant is not on campus</h1>
      <p className="mt-2 text-ink-muted">It may have moved, or the link is wrong.</p>
      <Link
        href="/"
        className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-strong px-5 text-sm font-bold text-white"
      >
        See restaurants near you
      </Link>
    </section>
  );
}
