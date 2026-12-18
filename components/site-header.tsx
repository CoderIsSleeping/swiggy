import Link from "next/link";
import { ChevronDown, GraduationCap, HelpCircle, Search, ShoppingBag } from "lucide-react";

const NAV_ITEMS = [
  { label: "Search", icon: Search },
  { label: "Help", icon: HelpCircle },
  { label: "Cart", icon: ShoppingBag },
];

export const SiteHeader = () => (
  <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:h-20 sm:px-6">
      <Link href="/" className="flex items-center gap-2" aria-label="Swiggy Campus home">
        <span className="grid size-9 place-items-center rounded-xl bg-brand text-white shadow-card">
          <GraduationCap className="size-5" strokeWidth={2.5} />
        </span>
        <span className="text-lg leading-none font-extrabold tracking-tight">
          Swiggy<span className="text-brand"> Campus</span>
        </span>
      </Link>

      <button
        type="button"
        className="hidden items-center gap-1 text-sm font-semibold text-ink sm:flex"
      >
        <span className="border-b-2 border-ink">North Campus</span>
        <span className="max-w-40 truncate font-normal text-ink-muted">Hostel Block C</span>
        <ChevronDown className="size-4 text-brand" />
      </button>

      <nav className="ml-auto flex items-center gap-1 sm:gap-6">
        {NAV_ITEMS.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            className="flex items-center gap-2 rounded-pill px-2 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand"
          >
            <Icon className="size-5" />
            <span className="hidden md:inline">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  </header>
);
