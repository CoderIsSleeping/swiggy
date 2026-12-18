import type { ReactNode } from "react";

type SectionHeaderProps = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
};

export const SectionHeader = ({ title, subtitle, action }: SectionHeaderProps) => (
  <div className="mb-5 flex items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
    </div>
    {action}
  </div>
);
