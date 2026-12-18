import { cn } from "@/lib/cn";

type VegMarkProps = {
  veg: boolean;
  className?: string;
};

/** The Indian veg / non-veg symbol: green dot or red triangle inside a square. */
export const VegMark = ({ veg, className }: VegMarkProps) => (
  <span
    role="img"
    aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
    className={cn(
      "inline-grid size-4 shrink-0 place-items-center rounded-[3px] border-[1.5px]",
      veg ? "border-veg" : "border-nonveg",
      className,
    )}
  >
    {veg ? (
      <span className="size-2 rounded-full bg-veg" />
    ) : (
      <span className="size-0 border-x-[4.5px] border-b-[7px] border-x-transparent border-b-nonveg" />
    )}
  </span>
);
