import { describe, expect, it } from "vitest";
import { FOOD_TAGS, findKitsByTags, findMenuItemsByTags } from "@/lib/data";
import { EXAMPLE_QUERIES, VIBE_LIBRARY, matchOffline } from "@/lib/scene/offline";
import { parseGeminiReading } from "@/lib/scene/gemini";

describe("matchOffline", () => {
  it("maps a show to its food world", () => {
    const reading = matchOffline("Squid Game marathon tonight");
    expect(reading.title).toBe("Seoul street-stall night");
    expect(reading.tags).toContain("korean");
    expect(reading.source).toBe("offline");
  });

  it("matches moods and moments, ignoring case and punctuation", () => {
    expect(matchOffline("RAINY evening!!").title).toBe("Rainy day comfort");
    expect(matchOffline("exam all-nighter").title).toBe("All-nighter fuel");
  });

  it("matches whole words only", () => {
    // "brain" must not trigger the "rain" entry.
    expect(matchOffline("brain fog").title).not.toBe("Rainy day comfort");
  });

  it("adds flavour words the user typed to the scene's tags", () => {
    const reading = matchOffline("naruto but make it spicy");
    expect(reading.title).toBe("Anime ramen shop");
    expect(reading.tags.slice(0, 2)).toEqual(["japanese", "spicy"]);
  });

  it("ranks dishes that match the scene's main flavours first", () => {
    const dishes = findMenuItemsByTags(matchOffline("naruto ramen but make it spicy").tags, 3);
    expect(dishes.every((dish) => dish.tags.includes("noodles"))).toBe(true);
  });

  it("builds a reading from flavour words alone", () => {
    const reading = matchOffline("something spicy and cheesy");
    expect(reading.tags).toEqual(["spicy", "cheesy"]);
  });

  it("falls back to comfort food for unknown scenes", () => {
    expect(matchOffline("xyz qwerty").title).toBe("Campus comfort pick");
  });

  it("only uses known food tags", () => {
    for (const entry of VIBE_LIBRARY) {
      for (const tag of entry.tags) expect(FOOD_TAGS).toContain(tag);
    }
  });

  it("finds real dishes and at least one kit for every example search", () => {
    for (const query of EXAMPLE_QUERIES) {
      const { tags } = matchOffline(query);
      expect(findMenuItemsByTags(tags).length, query).toBeGreaterThanOrEqual(4);
      expect(findKitsByTags(tags).length, query).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("parseGeminiReading", () => {
  const reply = (payload: unknown) => ({
    candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }],
  });

  it("accepts a well-formed reply", () => {
    const reading = parseGeminiReading(
      reply({
        title: "Seoul nights",
        vibe: "Spicy street food.",
        emoji: "🇰🇷",
        tags: ["korean", "spicy"],
        ideas: ["Tteokbokki"],
      }),
    );
    expect(reading).toMatchObject({
      title: "Seoul nights",
      tags: ["korean", "spicy"],
      source: "gemini",
    });
  });

  it("drops tags outside our list and rejects replies with none left", () => {
    const reading = parseGeminiReading(
      reply({ title: "x", vibe: "y", emoji: "z", tags: ["korean", "made-up"], ideas: [] }),
    );
    expect(reading?.tags).toEqual(["korean"]);
    expect(
      parseGeminiReading(reply({ title: "x", vibe: "y", emoji: "z", tags: ["nope"], ideas: [] })),
    ).toBeNull();
  });

  it("trims long text so a strange reply cannot break the layout", () => {
    const reading = parseGeminiReading(
      reply({
        title: "t".repeat(300),
        vibe: "v".repeat(500),
        emoji: "🍜🍜🍜🍜🍜🍜",
        tags: ["noodles"],
        ideas: Array.from({ length: 10 }, (_, index) => `idea ${index} ${"x".repeat(80)}`),
      }),
    );
    expect(reading!.title.length).toBeLessThanOrEqual(60);
    expect(reading!.vibe.length).toBeLessThanOrEqual(160);
    expect(reading!.ideas.length).toBeLessThanOrEqual(4);
    expect(reading!.ideas.every((idea) => idea.length <= 40)).toBe(true);
  });

  it("returns null for malformed replies", () => {
    expect(parseGeminiReading({})).toBeNull();
    expect(
      parseGeminiReading({ candidates: [{ content: { parts: [{ text: "not json" }] } }] }),
    ).toBeNull();
    expect(parseGeminiReading(null)).toBeNull();
  });
});
