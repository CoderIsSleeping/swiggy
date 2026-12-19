"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Armchair, Info, Package, ShoppingBag, Users } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { RampChart } from "@/components/impact/ramp-chart";
import { DemoTally } from "@/components/impact/demo-tally";
import {
  ASSUMPTIONS,
  DEFAULT_INPUTS,
  computeImpact,
  firstYearRamp,
  formatCountShort,
  formatRupeesShort,
  type ImpactInputs,
} from "@/lib/impact/model";

const SLIDERS: {
  key: keyof ImpactInputs;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
}[] = [
  { key: "campuses", label: "Campuses", min: 1, max: 500, step: 1, format: (v) => `${v}` },
  {
    key: "studentsPerCampus",
    label: "Students per campus",
    min: 1_000,
    max: 30_000,
    step: 500,
    format: (v) => v.toLocaleString("en-IN"),
  },
  {
    key: "adoption",
    label: "Students using it monthly",
    min: 0.05,
    max: 0.6,
    step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
];

const MODULE_STYLE = {
  fest: { emoji: "🎪", href: "/fest" },
  treat: { emoji: "🎉", href: "/treat" },
  scene: { emoji: "🎬", href: "/scene" },
} as const;

export const ImpactDashboard = () => {
  const [inputs, setInputs] = useState<ImpactInputs>(DEFAULT_INPUTS);
  const impact = computeImpact(inputs);
  const ramp = firstYearRamp(inputs);
  const largestModuleGmv = Math.max(...impact.modules.map((entry) => entry.gmv), 1);

  const tiles = [
    {
      icon: ShoppingBag,
      label: "Orders a month",
      value: impact.monthlyOrders,
      format: formatCountShort,
    },
    {
      icon: Users,
      label: "Active students",
      value: impact.activeStudents,
      format: formatCountShort,
    },
    {
      icon: Armchair,
      label: "Off-peak Dineout seats filled",
      value: impact.offPeakSeats,
      format: formatCountShort,
    },
    {
      icon: Package,
      label: "Instamart kits sold",
      value: impact.kitOrders,
      format: formatCountShort,
    },
  ];

  return (
    <div className="pb-20">
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
          <p className="text-sm font-bold tracking-wider text-brand uppercase">Impact</p>
          <h1 className="mt-2 max-w-2xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            What Swiggy Campus could be worth.
          </h1>
          <p className="mt-4 max-w-2xl text-white/75">
            Move the sliders to size the opportunity. These are{" "}
            <strong className="text-white">illustrative numbers from our own assumptions</strong>,
            not Swiggy data. Every assumption is listed at the bottom of this page.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-8 sm:px-6">
        <section
          data-demo="impact-calculator"
          className="grid grid-cols-1 gap-6 rounded-3xl bg-surface p-5 shadow-card ring-1 ring-line sm:p-7 lg:grid-cols-[320px_minmax(0,1fr)]"
        >
          <div className="space-y-6">
            {SLIDERS.map((slider) => {
              const id = `impact-${slider.key}`;
              return (
                <div key={slider.key}>
                  <label htmlFor={id} className="mb-2 flex justify-between text-sm font-bold">
                    {slider.label}
                    <span className="text-brand-ink tabular-nums">
                      {slider.format(inputs[slider.key])}
                    </span>
                  </label>
                  <input
                    id={id}
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={inputs[slider.key]}
                    onChange={(event) =>
                      setInputs((current) => ({
                        ...current,
                        [slider.key]: Number(event.target.value),
                      }))
                    }
                    className="w-full accent-brand"
                  />
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setInputs(DEFAULT_INPUTS)}
              className="text-xs font-semibold text-ink-faint hover:text-brand"
            >
              Reset to 50 campuses
            </button>
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink-muted">Monthly order value (GMV)</p>
            <p className="text-5xl font-extrabold tracking-tight text-ink tabular-nums">
              <AnimatedNumber value={impact.monthlyGmv} format={formatRupeesShort} />
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              About{" "}
              <span className="font-bold text-ink">
                {formatRupeesShort(impact.monthlyGmv * 12)}
              </span>{" "}
              a year once every campus is fully ramped.
            </p>

            <ul className="mt-6 space-y-3" aria-label="Monthly order value by module">
              {impact.modules.map((entry) => {
                const style = MODULE_STYLE[entry.id];
                const share = entry.gmv / Math.max(impact.monthlyGmv, 1);
                return (
                  <li key={entry.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <Link href={style.href} className="font-bold hover:text-brand">
                        <span aria-hidden>{style.emoji}</span> {entry.label}
                      </Link>
                      <span className="text-ink-muted tabular-nums">
                        <span className="font-bold text-ink">{formatRupeesShort(entry.gmv)}</span> ·{" "}
                        {Math.round(share * 100)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-surface-muted">
                      <motion.div
                        className="h-full rounded-pill bg-brand"
                        initial={false}
                        animate={{ width: `${(entry.gmv / largestModuleGmv) * 100}%` }}
                        transition={{ type: "spring", stiffness: 140, damping: 22 }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-ink-faint">{entry.detail}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tiles.map(({ icon: Icon, label, value, format }) => (
            <div key={label} className="rounded-card bg-surface p-5 ring-1 ring-line">
              <Icon className="size-5 text-brand-ink" />
              <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums">
                <AnimatedNumber value={value} format={format} />
              </p>
              <p className="text-sm text-ink-muted">{label}</p>
            </div>
          ))}
        </section>

        <section className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-7">
          <h2 className="text-xl font-extrabold tracking-tight">The first year</h2>
          <p className="text-sm text-ink-muted">
            Monthly order value as campuses join evenly through the year, each taking{" "}
            {ASSUMPTIONS.rampMonths} months to reach full use. Hover a bar for the number.
          </p>
          <RampChart data={ramp} />
        </section>

        <DemoTally />

        <section className="rounded-3xl bg-surface-muted p-5 sm:p-7">
          <h2 className="flex items-center gap-2 font-extrabold">
            <Info className="size-4" /> Assumptions behind these numbers
          </h2>
          <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-1.5 text-sm text-ink-muted sm:grid-cols-2">
            <li>
              {ASSUMPTIONS.festOrdersPerCampusMonth} fest or club bulk orders per campus a month
            </li>
            <li>₹{ASSUMPTIONS.festOrderValue.toLocaleString("en-IN")} average fest order</li>
            <li>
              {ASSUMPTIONS.treatsPerActiveStudentMonth * 100}% of active students host a treat each
              month
            </li>
            <li>
              {ASSUMPTIONS.guestsPerTreat} guests a treat, ₹{ASSUMPTIONS.treatSpendPerHead} a head
            </li>
            <li>
              {ASSUMPTIONS.offPeakShare * 100}% of treat seats land in weekday 3 to 6 pm off-peak
              slots
            </li>
            <li>
              {ASSUMPTIONS.sceneOrdersPerActiveStudentMonth} Scene-to-Plate orders per active
              student a month, ₹{ASSUMPTIONS.sceneOrderValue} each
            </li>
            <li>
              {ASSUMPTIONS.kitAttachRate * 100}% add an Instamart kit worth ₹{ASSUMPTIONS.kitValue}
            </li>
            <li>Campuses join evenly over the year</li>
          </ul>
          <p className="mt-3 text-xs text-ink-faint">
            Prototype model for the hackathon pitch. Not based on Swiggy&apos;s internal data.
          </p>
        </section>
      </div>
    </div>
  );
};
