import { describe, expect, test } from "bun:test";

import { ANIME_CACHE } from "@/features/anime/anime-cache";

/**
 * Cache tags are an invalidation contract, not an implementation detail.
 * Pinning the exact strings here means a refactor that re-spells them is caught
 * as the contract change it is.
 */
describe("ANIME_CACHE", () => {
  test("global tags stay stable", () => {
    expect(ANIME_CACHE.all).toBe("anime");
    expect(ANIME_CACHE.homeFeed).toBe("anime:home:feed");
  });

  test("browse tags key the collection and the filter hash", () => {
    expect(ANIME_CACHE.browse("trending")).toBe("anime:browse:trending");
    expect(ANIME_CACHE.browseCollection("trending", "genre=Action")).toBe(
      "anime:browse:trending:genre=Action",
    );
  });

  test("detail tags keep their per-id shape", () => {
    expect(ANIME_CACHE.detail(21)).toBe("anime:detail:21");
    expect(ANIME_CACHE.characters(21)).toBe("anime:characters:21");
    expect(ANIME_CACHE.staff(21)).toBe("anime:staff:21");
    expect(ANIME_CACHE.subSection(21, "relations")).toBe("anime:sub:21:relations");
  });

  test("airing tags preserve the week and day contract", () => {
    expect(ANIME_CACHE.airingDay("2026-12-08", 1_700_000_000)).toBe(
      "anime:airing:day:2026-12-08:1700000000",
    );
    expect(ANIME_CACHE.airingWeekItems(1_700_000_000)).toBe(
      "anime:airing:day:week:1700000000:1700000000",
    );
    expect(ANIME_CACHE.airingWeek("2026-12-08", 420)).toBe("anime:airing:day:week:2026-12-08:420");
  });
});
