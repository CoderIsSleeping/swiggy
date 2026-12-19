"use client";

import { motion } from "motion/react";
import { Bike, MapPin } from "lucide-react";
import type { Wave } from "@/lib/fest/wave-planner";
import { formatTime12h } from "@/lib/fest/wave-planner";

const MAP = { width: 640, height: 320 };
const VENUE = { x: MAP.width / 2, y: MAP.height / 2 + 10 };
const WAVE_COLOURS = ["#ff5200", "#7b2ff7", "#1ba672", "#0ea5e9", "#f5a623"];
const RIDE_SECONDS = 2.6;
const WAVE_STAGGER_SECONDS = 1.1;

type DeliveryWavesProps = {
  waves: Wave[];
  venueName: string;
  serveTime: string;
};

/** Labels near the map edges grow inwards so they are never clipped. */
const EDGE_ZONE = 150;
const labelAnchor = (x: number) =>
  x < EDGE_ZONE ? "start" : x > MAP.width - EDGE_ZONE ? "end" : "middle";
const labelOffset = (x: number) => (x < EDGE_ZONE ? -10 : x > MAP.width - EDGE_ZONE ? 10 : 0);

/** Place restaurants on an arc around the venue so every route is visible. */
const placeRestaurants = (ids: string[]) =>
  new Map(
    ids.map((id, index) => {
      // Spread across the top half: from left (about 200°) to right (about 340°).
      const share = ids.length === 1 ? 0.5 : index / (ids.length - 1);
      const angle = Math.PI * (1.1 + 0.8 * share);
      return [id, { x: VENUE.x + Math.cos(angle) * 250, y: VENUE.y + Math.sin(angle) * 125 }];
    }),
  );

export const DeliveryWaves = ({ waves, venueName, serveTime }: DeliveryWavesProps) => {
  const restaurants = [
    ...new Map(
      waves.flatMap((wave) => wave.stops).map((stop) => [stop.restaurantId, stop.restaurantName]),
    ),
  ];
  const positions = placeRestaurants(restaurants.map(([id]) => id));
  const cycleSeconds = waves.length * WAVE_STAGGER_SECONDS + RIDE_SECONDS;

  return (
    <section className="rounded-3xl bg-surface p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold">Delivery waves</h2>
          <p className="text-sm text-ink-muted">
            {waves.length} {waves.length === 1 ? "wave" : "waves"}, 20 minutes apart, all in before{" "}
            {formatTime12h(serveTime)}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-success/10 px-2.5 py-1 text-xs font-bold text-success">
          <span className="size-2 animate-pulse rounded-full bg-success" /> Live tracking (demo)
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl bg-[#f6f3ee]">
        <svg
          viewBox={`0 0 ${MAP.width} ${MAP.height}`}
          className="h-auto w-full"
          role="img"
          aria-label="Map of riders travelling from restaurants to the venue"
        >
          <defs>
            <pattern id="campus-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M32 0H0V32" fill="none" stroke="#e7e1d6" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={MAP.width} height={MAP.height} fill="url(#campus-grid)" />
          <ellipse cx={VENUE.x} cy={VENUE.y} rx="120" ry="70" fill="#e4f2e9" />

          {restaurants.map(([id]) => {
            const from = positions.get(id)!;
            return (
              <line
                key={`route-${id}`}
                x1={from.x}
                y1={from.y}
                x2={VENUE.x}
                y2={VENUE.y}
                stroke="#d6cfc2"
                strokeWidth="3"
                strokeDasharray="6 6"
                strokeLinecap="round"
              />
            );
          })}

          {waves.flatMap((wave) =>
            wave.stops.map((stop) => {
              const from = positions.get(stop.restaurantId)!;
              return (
                <motion.g
                  key={`rider-${wave.index}-${stop.restaurantId}`}
                  initial={{ x: from.x, y: from.y, opacity: 0 }}
                  animate={{
                    x: [from.x, VENUE.x],
                    y: [from.y, VENUE.y],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: RIDE_SECONDS,
                    delay: wave.index * WAVE_STAGGER_SECONDS,
                    repeat: Infinity,
                    repeatDelay: cycleSeconds - RIDE_SECONDS,
                    ease: "easeInOut",
                    opacity: {
                      times: [0, 0.1, 0.85, 1],
                      duration: RIDE_SECONDS,
                      delay: wave.index * WAVE_STAGGER_SECONDS,
                      repeat: Infinity,
                      repeatDelay: cycleSeconds - RIDE_SECONDS,
                    },
                  }}
                >
                  <circle r="11" fill={WAVE_COLOURS[wave.index % WAVE_COLOURS.length]} />
                  <text textAnchor="middle" dy="4" fontSize="11" fontWeight="800" fill="#fff">
                    {wave.index + 1}
                  </text>
                </motion.g>
              );
            }),
          )}

          {restaurants.map(([id, name]) => {
            const point = positions.get(id)!;
            return (
              <g key={`pin-${id}`} transform={`translate(${point.x} ${point.y})`}>
                <circle r="7" fill="#02060c" />
                <circle r="3" fill="#fff" />
                <text
                  y="-14"
                  x={labelOffset(point.x)}
                  textAnchor={labelAnchor(point.x)}
                  fontSize="12"
                  fontWeight="700"
                  fill="#02060c"
                >
                  {name}
                </text>
              </g>
            );
          })}

          <g transform={`translate(${VENUE.x} ${VENUE.y})`}>
            <motion.circle
              r="18"
              fill="#ff5200"
              animate={{ r: [18, 26, 18], opacity: [0.35, 0, 0.35] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <circle r="16" fill="#ff5200" />
            <text textAnchor="middle" dy="5" fontSize="15">
              🎪
            </text>
            <text y="34" textAnchor="middle" fontSize="13" fontWeight="800" fill="#02060c">
              {venueName}
            </text>
          </g>
        </svg>
      </div>

      <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {waves.map((wave) => (
          <motion.li
            key={wave.index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + wave.index * 0.08 }}
            className="rounded-2xl p-4 ring-1 ring-line"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                <span
                  className="grid size-6 place-items-center rounded-full text-xs text-white"
                  style={{ background: WAVE_COLOURS[wave.index % WAVE_COLOURS.length] }}
                >
                  {wave.index + 1}
                </span>
                Wave {wave.index + 1}
              </span>
              <span className="text-sm font-bold tabular-nums">{formatTime12h(wave.arrival)}</span>
            </div>
            <p className="mt-2 flex items-center gap-3 text-xs font-semibold text-ink-muted">
              <span>{wave.servings} servings</span>
              <span className="inline-flex items-center gap-1">
                <Bike className="size-3.5" /> {wave.riders} riders
              </span>
            </p>
            <p className="mt-1 flex items-start gap-1 text-xs text-ink-faint">
              <MapPin className="mt-0.5 size-3 shrink-0" />
              {wave.stops.map((stop) => stop.restaurantName).join(", ")}
            </p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
};
