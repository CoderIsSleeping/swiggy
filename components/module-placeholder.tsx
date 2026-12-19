import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getModule, type CampusModule } from "@/lib/modules";
import { cn } from "@/lib/cn";

type ModulePlaceholderProps = {
  slug: CampusModule["slug"];
};

export const ModulePlaceholder = ({ slug }: ModulePlaceholderProps) => {
  const campusModule = getModule(slug);
  const Icon = campusModule.icon;

  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <span
        className={cn(
          "mx-auto grid size-20 place-items-center rounded-3xl bg-gradient-to-br text-white shadow-lift",
          campusModule.accent,
        )}
      >
        <Icon className="size-10" />
      </span>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{campusModule.name}</h1>
      <p className="mt-3 text-ink-muted">{campusModule.description}</p>
      <p className="mt-6 inline-flex rounded-pill bg-brand-soft px-4 py-1.5 text-sm font-semibold text-brand-ink">
        Being built in Milestone {campusModule.milestone}
      </p>
      <div className="mt-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-brand"
        >
          <ArrowLeft className="size-4" /> Back to campus
        </Link>
      </div>
    </section>
  );
};
