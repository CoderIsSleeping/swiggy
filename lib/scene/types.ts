import type { FoodTag } from "@/lib/data";

/** How Scene-to-Plate understood a query. The dishes and kits are looked up from `tags`. */
export type SceneReading = {
  /** Short name for the mood, e.g. "Seoul street-stall night". */
  title: string;
  /** One sentence on why this food fits the scene. */
  vibe: string;
  emoji: string;
  /** Food tags from our closed list; these drive the matching. */
  tags: FoodTag[];
  /** A few dish ideas in plain words, shown as chips. */
  ideas: string[];
  source: "gemini" | "offline";
};

export type SceneResponse = SceneReading & {
  /** Set when Gemini was skipped or failed, so the UI can say why it used the offline match. */
  fallbackReason?: "no-key" | "timeout" | "error";
};

export const MAX_QUERY_LENGTH = 120;
