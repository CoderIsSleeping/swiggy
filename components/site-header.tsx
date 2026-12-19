import Link from "next/link";
import { BarChart3, ChevronDown, GraduationCap, Search } from "lucide-react";
import { CampusToggle } from "@/components/campus-toggle";
import { CartButton } from "@/components/cart/cart-button";
import { DemoButton } from "@/components/demo/demo-button";

const NAV_LINKS = [
  { label: "Search", href: "/scene", icon: Search },
  { label: "Impact", href: "/impact", icon: BarChart3 },
];

export const SiteHeader = () => (
  <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur print:hidden">
    <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:h-20 sm:gap-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2" aria-label="Swiggy Campus home">
        <span className="grid size-9 place-items-center rounded-xl bg-brand text-white shadow-card">
          <GraduationCap className="size-5" strokeWidth={2.5} />
        </span>
        <span className="hidden text-lg leading-none font-extrabold tracking-tight min-[400px]:inline">
          Swiggy<span className="text-brand-ink"> Campus</span>
        </span>
      </Link>

      <button
        type="button"
        className="hidden items-center gap-1 text-sm font-semibold text-ink lg:flex"
      >
        <span className="border-b-2 border-ink">North Campus</span>
        <span className="max-w-40 truncate font-normal text-ink-muted">Hostel Block C</span>
        <ChevronDown className="size-4 text-brand-ink" />
      </button>

      <nav className="ml-auto flex items-center gap-1 sm:gap-4">
        <CampusToggle />
        {NAV_LINKS.map(({ label, href, icon: Icon }) => (
          <Link
            key={label}
            href={href}
            aria-label={label}
            className="flex items-center gap-2 rounded-pill px-2 py-2 text-sm font-semibold text-ink/80 transition-colors hover:text-brand"
          >
            <Icon className="size-5" />
            <span className="hidden md:inline">{label}</span>
          </Link>
        ))}
        <DemoButton />
        <CartButton />
      </nav>
    </div>
  </header>
);
