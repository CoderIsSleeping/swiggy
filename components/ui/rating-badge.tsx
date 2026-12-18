import { Star } from "lucide-react";

export const RatingBadge = ({ rating }: { rating: number }) => (
  <span className="inline-flex items-center gap-1.5">
    <span className="grid size-4.5 place-items-center rounded-full bg-veg">
      <Star className="size-2.5 fill-white text-white" />
    </span>
    {rating.toFixed(1)}
  </span>
);
