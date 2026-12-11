import type { AnimeCollection } from "./types/anime";

/**
 * The one place cache-tag strings are built.
 *
 * Tags are the invalidation contract for every `"use cache: remote"` read in
 * `anime-queries.ts`. Keeping the strings here means a tag can be added or
 * renamed once instead of being re-spelled at each call site, and it is what
 * lets the read-only app stay invalidatable if a write path ever arrives.
 *
 * The strings themselves are pinned by `tests/anime-cache.test.ts` — changing
 * one is a cache-contract change, not a refactor.
 */
export const ANIME_CACHE = {
  /** Root tag: invalidating it drops every anime read at once. */
  all: "anime",
  /** Every page of a collection, regardless of filters. */
  browse: (collection: AnimeCollection) => `anime:browse:${collection}` as const,
  /** One collection + filter combination, across all of its pages. */
  browseCollection: (collection: AnimeCollection, hash: string) =>
    `anime:browse:${collection}:${hash}` as const,
  /** The homepage feed shared by every home section. */
  homeFeed: "anime:home:feed",
  detail: (id: number) => `anime:detail:${id}` as const,
  characters: (id: number) => `anime:characters:${id}` as const,
  staff: (id: number) => `anime:staff:${id}` as const,
  subSection: (id: number, section: "relations" | "recs" | "airing") =>
    `anime:sub:${id}:${section}` as const,
  /** Raw week fetch used to derive the per-day counts. */
  airingWeekItems: (windowStart: number) =>
    `anime:airing:day:week:${windowStart}:${windowStart}` as const,
  /** Complete day fetch used when the week cap is reached. */
  airingDayItems: (windowStart: number) => `anime:airing:day:full:${windowStart}` as const,
  /** Offset-derived per-day slice of that week. */
  airingWeek: (day: string, offsetMinutes: number) =>
    `anime:airing:day:week:${day}:${offsetMinutes}` as const,
} as const;
