import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgePercent, Bike, Clock, MapPin, PartyPopper, Users } from "lucide-react";
import { RatingBadge } from "@/components/ui/rating-badge";
import { RestaurantMenu } from "@/components/restaurant/restaurant-menu";
import { getMenuSections, getRestaurantBySlug, getRestaurants } from "@/lib/data";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/cn";

export const generateStaticParams = () =>
  getRestaurants().map((restaurant) => ({ slug: restaurant.slug }));

export const generateMetadata = async ({
  params,
}: PageProps<"/restaurant/[slug]">): Promise<Metadata> => {
  const { slug } = await params;
  return { title: getRestaurantBySlug(slug)?.name ?? "Restaurant not found" };
};

export default function RestaurantPage({ params }: PageProps<"/restaurant/[slug]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-brand"
      >
        <ArrowLeft className="size-4" /> Home
      </Link>
      <Suspense fallback={<RestaurantSkeleton />}>
        <RestaurantDetails params={params} />
      </Suspense>
    </div>
  );
}

/** Reads the URL inside Suspense so the page shell is shared by every restaurant link. */
const RestaurantDetails = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const restaurant = getRestaurantBySlug(slug);
  if (!restaurant) notFound();

  const sections = getMenuSections(restaurant.id);

  return (
    <>
      <header className="mt-4">
        <h1 className="text-3xl font-extrabold tracking-tight">{restaurant.name}</h1>
        <div className="mt-4 rounded-3xl bg-gradient-to-b from-surface-muted to-surface p-4 ring-1 ring-line">
          <div className="rounded-2xl bg-surface p-4 shadow-card">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold">
              <RatingBadge rating={restaurant.rating} />
              <span className="text-ink-muted">
                ({(restaurant.ratingCount / 1000).toFixed(1)}K+ ratings)
              </span>
              <span className="text-ink-faint">•</span>
              {formatRupees(restaurant.priceForTwo)} for two
            </p>
            <p className="mt-1 text-sm font-semibold text-brand-ink">
              {restaurant.cuisines.join(", ")}
            </p>
            <div className="mt-3 space-y-1.5 text-sm">
              <p className="flex items-center gap-2">
                <MapPin className="size-4 text-ink-faint" />
                <span className="font-semibold">Outlet</span>
                <span className="text-ink-muted">{restaurant.area}</span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="size-4 text-ink-faint" />
                <span className="font-semibold">{restaurant.etaMin} mins</span>
                <span className="text-ink-muted">{restaurant.distanceKm} km from campus</span>
              </p>
              <p className="flex items-center gap-2">
                <Bike className="size-4 text-ink-faint" />
                <span className="text-ink-muted">
                  {restaurant.isLateNight ? "Delivers till 2 am" : "Delivers till 11 pm"}
                </span>
              </p>
            </div>
          </div>
        </div>
      </header>

      {(restaurant.offer || restaurant.dineout || restaurant.bulk) && (
        <div className="-mx-4 mt-6 flex [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {restaurant.offer && (
            <InfoTile
              icon={<BadgePercent className="size-5" />}
              title={restaurant.offer}
              detail="Applied at checkout"
              tone="text-brand-ink"
            />
          )}
          {restaurant.bulk && (
            <InfoTile
              icon={<PartyPopper className="size-5" />}
              title={`Fest orders: ${restaurant.bulk.bulkDiscount}% off`}
              detail={`${restaurant.bulk.minMeals}+ meals, up to ${restaurant.bulk.mealsPerWave} per wave`}
              tone="text-[#ff5200]"
            />
          )}
          {restaurant.dineout && (
            <InfoTile
              icon={<Users className="size-5" />}
              title={`Dineout: ${restaurant.dineout.offPeakDiscount}% off, 3 to 6 pm`}
              detail={`Groups up to ${restaurant.dineout.maxGroupSize}, about ${formatRupees(restaurant.dineout.costPerHead)} per head`}
              tone="text-[#7b2ff7]"
            />
          )}
        </div>
      )}

      <RestaurantMenu sections={sections} restaurantName={restaurant.name} />
    </>
  );
};

const RestaurantSkeleton = () => (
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

const InfoTile = ({
  icon,
  title,
  detail,
  tone,
}: {
  icon: ReactNode;
  title: string;
  detail: string;
  tone: string;
}) => (
  <div className="flex min-w-64 shrink-0 items-center gap-3 rounded-2xl p-3 ring-1 ring-line">
    <span className={cn("grid size-10 place-items-center rounded-xl bg-surface-muted", tone)}>
      {icon}
    </span>
    <div className="min-w-0">
      <p className="truncate text-sm font-extrabold">{title}</p>
      <p className="truncate text-xs text-ink-muted">{detail}</p>
    </div>
  </div>
);
