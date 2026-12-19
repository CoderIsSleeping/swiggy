import { askGemini, GeminiTimeoutError } from "@/lib/scene/gemini";
import { matchOffline } from "@/lib/scene/offline";
import { MAX_QUERY_LENGTH, type SceneReading, type SceneResponse } from "@/lib/scene/types";

/**
 * POST /api/scene  { query: string }  →  SceneResponse
 *
 * Asks Gemini to read the scene; falls back to the offline library when there is no key,
 * Gemini is slow, or anything goes wrong. The API key never leaves the server.
 */

const GEMINI_TIMEOUT_MS = 6000;
const CACHE_LIMIT = 200;
const RATE_LIMIT = { requests: 20, windowMs: 60_000 };

/** Same query, same answer: saves the free Gemini quota during rehearsals. */
const cache = new Map<string, SceneReading>();
const hits = new Map<string, number[]>();

const remember = (key: string, reading: SceneReading) => {
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  cache.set(key, reading);
};

const isRateLimited = (client: string) => {
  const now = Date.now();
  const recent = (hits.get(client) ?? []).filter((at) => now - at < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(client, recent);
  return recent.length > RATE_LIMIT.requests;
};

const readQuery = async (request: Request) => {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("query" in body)) return null;
    const { query } = body;
    if (typeof query !== "string") return null;
    const trimmed = query.trim().replace(/\s+/g, " ");
    return trimmed.length > 0 && trimmed.length <= MAX_QUERY_LENGTH ? trimmed : null;
  } catch {
    return null;
  }
};

export async function POST(request: Request) {
  const query = await readQuery(request);
  if (!query) {
    return Response.json(
      { error: `Send a query between 1 and ${MAX_QUERY_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json({
      ...matchOffline(query),
      fallbackReason: "no-key",
    } satisfies SceneResponse);
  }

  const cacheKey = query.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return Response.json(cached satisfies SceneResponse);

  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (isRateLimited(client)) {
    return Response.json({
      ...matchOffline(query),
      fallbackReason: "error",
    } satisfies SceneResponse);
  }

  try {
    const reading = await askGemini({
      query,
      apiKey,
      model: process.env.GEMINI_MODEL || undefined,
      timeoutMs: GEMINI_TIMEOUT_MS,
    });
    remember(cacheKey, reading);
    return Response.json(reading satisfies SceneResponse);
  } catch (error) {
    const fallbackReason = error instanceof GeminiTimeoutError ? "timeout" : "error";
    console.warn(`[scene] Gemini fallback (${fallbackReason}):`, (error as Error).message);
    return Response.json({ ...matchOffline(query), fallbackReason } satisfies SceneResponse);
  }
}
