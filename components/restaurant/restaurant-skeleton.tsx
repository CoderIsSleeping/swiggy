/** Placeholder with the shape of a restaurant page, shown while it loads. */
export const RestaurantSkeleton = () => (
  <div className="mt-4 animate-pulse" aria-label="Loading restaurant">
    <div className="h-9 w-56 rounded-lg bg-surface-muted" />
    <div className="mt-4 h-44 rounded-3xl bg-surface-muted" />
    <div className="mt-6 flex gap-3">
      <div className="h-16 w-64 rounded-2xl bg-surface-muted" />
      <div className="h-16 w-64 rounded-2xl bg-surface-muted" />
    </div>
    {[0, 1, 2].map((row) => (
      <div key={row} className="mt-8 flex gap-4">
        <div className="flex-1 space-y-2">
          <div className="h-5 w-2/3 rounded bg-surface-muted" />
          <div className="h-4 w-1/4 rounded bg-surface-muted" />
          <div className="h-4 w-full rounded bg-surface-muted" />
        </div>
        <div className="size-28 rounded-2xl bg-surface-muted" />
      </div>
    ))}
  </div>
);
