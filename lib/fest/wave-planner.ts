import type { BillLine } from "./billing";

/**
 * Splits a fest order into delivery waves so food arrives hot and the venue is not swamped.
 * Each restaurant sends at most `mealsPerWave` servings per wave. Waves arrive 20 minutes
 * apart, and the last wave lands 10 minutes before serving time.
 *
 * The busiest restaurant decides how many waves there are. Every other restaurant is spread
 * over as many of those waves as its size allows, counted back from serving time, so a small
 * order arrives in the last wave (hot) instead of the first one (50 minutes early).
 */

export const WAVE_GAP_MINUTES = 20;
export const LAST_WAVE_BUFFER_MINUTES = 10;
export const SERVINGS_PER_RIDER = 40;
/** Do not send a rider out for fewer servings than this; fold them into fewer waves instead. */
export const MIN_SERVINGS_PER_STOP = 20;

export type WaveStop = { restaurantId: string; restaurantName: string; servings: number };

export type Wave = {
  index: number;
  arrival: string;
  servings: number;
  riders: number;
  stops: WaveStop[];
};

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const toTime = (totalMinutes: number) => {
  const wrapped = ((totalMinutes % 1440) + 1440) % 1440;
  const hours = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

export const formatTime12h = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const suffix = hours >= 12 ? "pm" : "am";
  return `${((hours + 11) % 12) + 1}:${String(minutes).padStart(2, "0")} ${suffix}`;
};

export const planWaves = (lines: BillLine[], serveTime: string): Wave[] => {
  const byRestaurant = new Map<string, { name: string; servings: number; perWave: number }>();
  for (const line of lines) {
    const current = byRestaurant.get(line.restaurant.id);
    byRestaurant.set(line.restaurant.id, {
      name: line.restaurant.name,
      servings: (current?.servings ?? 0) + line.servings,
      perWave: line.restaurant.bulk?.mealsPerWave ?? line.servings,
    });
  }

  const restaurants = [...byRestaurant].map(([restaurantId, entry]) => ({
    restaurantId,
    ...entry,
    neededWaves: Math.max(1, Math.ceil(entry.servings / entry.perWave)),
  }));
  const waveCount = Math.max(0, ...restaurants.map((restaurant) => restaurant.neededWaves));

  const chunks = restaurants.map(({ restaurantId, name, servings, neededWaves }) => {
    const affordableWaves = Math.floor(servings / MIN_SERVINGS_PER_STOP);
    const parts = Math.max(neededWaves, Math.min(waveCount, affordableWaves));
    const base = Math.floor(servings / parts);
    const offset = waveCount - parts;
    const slots: (WaveStop | undefined)[] = Array.from({ length: waveCount });
    for (let part = 0; part < parts; part += 1) {
      slots[offset + part] = {
        restaurantId,
        restaurantName: name,
        servings: base + (part < servings % parts ? 1 : 0),
      };
    }
    return slots;
  });

  const lastArrival = toMinutes(serveTime) - LAST_WAVE_BUFFER_MINUTES;

  return Array.from({ length: waveCount }, (_, index) => {
    const stops = chunks.flatMap((chunk) => (chunk[index] ? [chunk[index]] : []));
    const servings = stops.reduce((sum, stop) => sum + stop.servings, 0);
    return {
      index,
      arrival: toTime(lastArrival - (waveCount - 1 - index) * WAVE_GAP_MINUTES),
      servings,
      riders: stops.reduce((sum, stop) => sum + Math.ceil(stop.servings / SERVINGS_PER_RIDER), 0),
      stops,
    };
  });
};
