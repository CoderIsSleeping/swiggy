"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Mic, MicOff, Search, Sparkles, X } from "lucide-react";
import { SceneResults } from "@/components/scene/scene-results";
import { EXAMPLE_QUERIES, matchOffline } from "@/lib/scene/offline";
import { MAX_QUERY_LENGTH, type SceneResponse } from "@/lib/scene/types";
import { useSpeech } from "@/lib/use-speech";
import { cn } from "@/lib/cn";

const CLIENT_TIMEOUT_MS = 9000;
const PLACEHOLDER_INTERVAL_MS = 2600;

/** Asks our API route; if even that fails (offline laptop), matches in the browser. */
const fetchReading = async (query: string, signal: AbortSignal): Promise<SceneResponse> => {
  try {
    const response = await fetch("/api/scene", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(CLIENT_TIMEOUT_MS)]),
    });
    if (!response.ok) throw new Error(`Scene API replied ${response.status}`);
    return (await response.json()) as SceneResponse;
  } catch (error) {
    if (signal.aborted) throw error;
    return { ...matchOffline(query), fallbackReason: "error" };
  }
};

export const SceneSearch = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [searched, setSearched] = useState("");
  const [result, setResult] = useState<SceneResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const run = useCallback((text: string) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    fetchReading(text, controller.signal)
      .then((reading) => {
        setResult(reading);
        setIsLoading(false);
      })
      .catch(() => {
        // Superseded by a newer search; the newer one updates the screen.
      });
  }, []);

  const search = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, MAX_QUERY_LENGTH);
      if (!text) {
        inputRef.current?.focus();
        return;
      }
      setQuery(text);
      setSearched(text);
      setIsLoading(true);
      router.replace(`${pathname}?q=${encodeURIComponent(text)}`, { scroll: false });
      run(text);
    },
    [pathname, router, run],
  );

  useEffect(() => () => controllerRef.current?.abort(), []);

  /** Runs a search that arrived in the URL (shared link or guided demo), without pushing it again. */
  const searchFromUrl = useCallback(
    (raw: string) => {
      const text = raw.trim().slice(0, MAX_QUERY_LENGTH);
      if (!text) return;
      setQuery(text);
      setSearched(text);
      setIsLoading(true);
      run(text);
    },
    [run],
  );

  const prefersReducedMotion = useReducedMotion();
  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = setInterval(
      () => setPlaceholderIndex((index) => (index + 1) % EXAMPLE_QUERIES.length),
      PLACEHOLDER_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  const speech = useSpeech(search);

  return (
    <div className="pb-20">
      <Suspense>
        <UrlQueryWatcher current={searched} onQuery={searchFromUrl} />
      </Suspense>
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0f9d76] to-[#2bc4a0] text-white">
        <FloatingFood />
        <div className="relative mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <p className="text-sm font-bold tracking-wider uppercase opacity-90">Scene-to-Plate</p>
          <h1 className="mt-2 text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
            Eat what you watch.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-white/85">
            Type a show, a scene or a mood. Get dishes from campus restaurants and an Instamart kit
            to cook it yourself.
          </p>

          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              search(query);
            }}
            className="mx-auto mt-7 flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 shadow-lift"
          >
            <Search className="ml-2 size-5 shrink-0 text-ink-faint" />
            <div className="relative min-w-0 flex-1">
              <label htmlFor="scene-query" className="sr-only">
                Describe a show, scene or mood
              </label>
              <input
                ref={inputRef}
                id="scene-query"
                value={query}
                maxLength={MAX_QUERY_LENGTH}
                onChange={(event) => setQuery(event.target.value)}
                autoComplete="off"
                className="h-11 w-full bg-transparent text-base text-ink outline-none"
              />
              {!query && (
                <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden text-left text-ink-faint">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={placeholderIndex}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="truncate"
                    >
                      Try “{EXAMPLE_QUERIES[placeholderIndex]}”
                    </motion.span>
                  </AnimatePresence>
                </div>
              )}
            </div>
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="grid size-9 shrink-0 place-items-center rounded-xl text-ink-faint hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            )}
            {speech.isSupported && (
              <button
                type="button"
                onClick={speech.isListening ? speech.stop : speech.start}
                aria-label={speech.isListening ? "Stop voice search" : "Search by voice"}
                aria-pressed={speech.isListening}
                className={cn(
                  "relative grid size-10 shrink-0 place-items-center rounded-xl transition-colors",
                  speech.isListening
                    ? "bg-danger text-white"
                    : "text-[#0b7d5e] hover:bg-[#0f9d76]/10",
                )}
              >
                {speech.isListening && (
                  <span className="absolute inset-0 animate-ping rounded-xl bg-danger/40" />
                )}
                {speech.isListening ? (
                  <MicOff className="relative size-5" />
                ) : (
                  <Mic className="size-5" />
                )}
              </button>
            )}
            <button
              type="submit"
              aria-label="Plate it"
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-bold text-white transition-transform active:scale-[0.97] sm:px-5"
            >
              <Sparkles className="size-4" />
              <span className="hidden sm:inline">Plate it</span>
            </button>
          </form>

          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap justify-center gap-2">
            {EXAMPLE_QUERIES.slice(0, 5).map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => search(example)}
                className="rounded-pill bg-white/15 px-3 py-1.5 text-sm font-semibold ring-1 ring-white/30 transition-colors hover:bg-white/25"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <ReadingScene key="loading" query={searched} />
          ) : result ? (
            <SceneResults key={`${searched}-${result.title}`} reading={result} query={searched} />
          ) : (
            <HowItWorks key="idle" onTry={search} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/**
 * Reads ?q= from the URL. It lives in its own Suspense boundary because useSearchParams makes
 * whatever renders it request-time; keeping it tiny lets the hero and form prerender (ISSUE-023).
 */
const UrlQueryWatcher = ({
  current,
  onQuery,
}: {
  current: string;
  onQuery: (query: string) => void;
}) => {
  const urlQuery = useSearchParams().get("q") ?? "";
  useEffect(() => {
    if (urlQuery && urlQuery !== current) onQuery(urlQuery);
    // Only react to the URL changing, not to searches typed into the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);
  return null;
};

const FOOD_EMOJIS = ["🍜", "🍕", "🍣", "🌮", "🥟", "🍩", "🍛", "🧋"];

const FloatingFood = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 select-none">
    {FOOD_EMOJIS.map((emoji, index) => (
      <motion.span
        key={emoji}
        className="absolute text-3xl opacity-25 sm:text-4xl"
        style={{ left: `${6 + index * 12}%`, top: `${index % 2 === 0 ? 14 : 66}%` }}
        animate={{ y: [0, -14, 0], rotate: [0, index % 2 === 0 ? 8 : -8, 0] }}
        transition={{
          duration: 4 + (index % 3),
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.3,
        }}
      >
        {emoji}
      </motion.span>
    ))}
  </div>
);

const ReadingScene = ({ query }: { query: string }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="py-10"
    role="status"
    aria-live="polite"
  >
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="flex gap-2 text-3xl">
        {FOOD_EMOJIS.slice(0, 4).map((emoji, index) => (
          <motion.span
            key={emoji}
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: index * 0.12 }}
          >
            {emoji}
          </motion.span>
        ))}
      </div>
      <p className="font-bold">Reading the scene: “{query}”</p>
    </div>
    <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[0, 1, 2, 3].map((key) => (
        <div key={key} className="h-44 animate-pulse rounded-card bg-surface-muted" />
      ))}
    </div>
  </motion.div>
);

const STEPS = [
  { emoji: "🎬", title: "Describe the scene", detail: "A show, an anime, a mood, a match night" },
  {
    emoji: "✨",
    title: "We read the vibe",
    detail: "Gemini turns it into flavours, or our offline matcher does",
  },
  {
    emoji: "🛵",
    title: "Order or cook",
    detail: "Dishes nearby in 25 min, or a 10-minute Instamart kit",
  },
];

const HowItWorks = ({ onTry }: { onTry: (query: string) => void }) => (
  <motion.section
    initial={{ y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    className="py-10"
  >
    <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {STEPS.map((step, index) => (
        <motion.li
          key={step.title}
          initial={{ y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.08 }}
          className="rounded-card bg-surface p-5 ring-1 ring-line"
        >
          <span className="text-3xl" aria-hidden>
            {step.emoji}
          </span>
          <p className="mt-2 font-extrabold">{step.title}</p>
          <p className="text-sm text-ink-muted">{step.detail}</p>
        </motion.li>
      ))}
    </ol>
    <div className="mt-8 text-center">
      <button
        type="button"
        onClick={() => onTry("Squid Game marathon")}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0b7d5e] hover:underline"
      >
        See an example: Squid Game marathon <ArrowRight className="size-4" />
      </button>
    </div>
  </motion.section>
);
