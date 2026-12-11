import { describe, expect, test } from "bun:test";

import { getFilterState } from "@/features/anime/lib/filter-constants";
import { buildFilterHash, normalizeFilters, readFilters } from "@/features/anime/lib/filter-core";
import { MAX_GENRE_FILTERS, MAX_SEARCH_CHARS } from "@/features/anime/lib/filter-limits";
import { GENRES } from "@/features/anime/lib/genres";
import { parseFilters } from "@/features/anime/lib/parse-filters";

/**
 * The two doors must agree.
 *
 * `parseFilters` (Server Component) and `getFilterState` (client sidebar) used
 * to validate independently. These cases pin the contract: any query string
 * must produce the same filter set on both sides, so the grid and the sidebar
 * can never disagree about what is filtered.
 */

type Query = Record<string, string | string[] | undefined>;

/** A `get/getAll` source over a plain record, the way useSearchParams behaves. */
function urlSource(query: Query) {
  const list = (value: string | string[] | undefined): string[] =>
    Array.isArray(value) ? value : value === undefined ? [] : [value];
  return {
    get: (name: string) => {
      const value = query[name];
      return typeof value === "string" ? value : null;
    },
    getAll: (name: string) => list(query[name]),
  };
}

function expectAgreement(query: Query) {
  const server = parseFilters(query);
  const client = getFilterState(urlSource(query));

  const serverView = {
    genre: server.genre ?? [],
    format: server.format ?? [],
    status: server.status ?? [],
    season: server.season ?? "",
    year: server.year === undefined ? "" : String(server.year),
    country: server.country ?? "",
    search: server.search ?? "",
    isAdult: server.isAdult === true,
  };

  expect(client).toEqual(serverView);
  return server;
}

describe("parseFilters and getFilterState agree", () => {
  test("on an empty query", () => {
    expect(expectAgreement({})).toEqual({});
  });

  test("on a full single-value query", () => {
    const filters = expectAgreement({
      genre: "Action",
      format: "TV",
      status: "RELEASING",
      season: "SUMMER",
      year: "2026",
      country: "JP",
      search: "attack",
      isAdult: "true",
    });
    expect(filters).toEqual({
      genre: ["Action"],
      format: ["TV"],
      status: ["RELEASING"],
      season: "SUMMER",
      year: 2026,
      country: "JP",
      search: "attack",
      isAdult: true,
    });
  });

  test("on repeated params", () => {
    const filters = expectAgreement({
      format: ["TV", "MOVIE"],
      status: ["RELEASING", "FINISHED"],
    });
    expect(filters.format).toEqual(["TV", "MOVIE"]);
    expect(filters.status).toEqual(["RELEASING", "FINISHED"]);
  });

  test("on values that are invalid for their key", () => {
    expect(expectAgreement({ format: "NOT_A_FORMAT", status: "NOPE" })).toEqual({});
    expect(expectAgreement({ season: "MONSOON" })).toEqual({});
    expect(expectAgreement({ country: "ZZ" })).toEqual({});
    expect(expectAgreement({ year: "1200" })).toEqual({});
    expect(expectAgreement({ year: "20x6" })).toEqual({});
  });

  test("on isAdult=false being an explicit value, not absent", () => {
    expect(expectAgreement({ isAdult: "false" })).toEqual({ isAdult: false });
    expect(expectAgreement({ isAdult: "yes" })).toEqual({});
  });

  test("on duplicate values, keeping first-seen order", () => {
    expect(expectAgreement({ format: ["TV", "TV", "MOVIE"] }).format).toEqual(["TV", "MOVIE"]);
  });

  test("on empty and whitespace-only values", () => {
    expect(expectAgreement({ genre: "", search: "   " })).toEqual({});
  });

  test("on a search that needs trimming", () => {
    expect(expectAgreement({ search: "  attack  " }).search).toBe("attack");
  });
});

describe("readFilters", () => {
  test("ignores unknown params entirely", () => {
    expect(readFilters(urlSource({ studio: "Mappa", sort: "SCORE" }))).toEqual({});
  });

  test("rejects a year that is well-formed but out of range", () => {
    expect(readFilters(urlSource({ year: "1899" })).year).toBeUndefined();
    expect(readFilters(urlSource({ year: "2101" })).year).toBeUndefined();
    expect(readFilters(urlSource({ year: "1900" })).year).toBe(1900);
    expect(readFilters(urlSource({ year: "2100" })).year).toBe(2100);
  });

  test("only accepts AniList's closed genre vocabulary", () => {
    expect(readFilters(urlSource({ genre: ["Action", "NotAGenre", "Sci-Fi"] })).genre).toEqual([
      "Action",
      "Sci-Fi",
    ]);
  });

  test("caps free-text values so cache keys stay bounded", () => {
    const search = "x".repeat(MAX_SEARCH_CHARS + 50);
    const genres = GENRES.slice(0, MAX_GENRE_FILTERS + 3);

    expect(readFilters(urlSource({ search })).search).toBe("x".repeat(MAX_SEARCH_CHARS));
    expect(readFilters(urlSource({ genre: [...genres] })).genre).toHaveLength(MAX_GENRE_FILTERS);
  });

  test("normalizes action arguments as untrusted data", () => {
    expect(normalizeFilters(null)).toEqual({});
    expect(normalizeFilters("genre=Action")).toEqual({});
    expect(
      normalizeFilters({
        genre: ["Action", 7, { evil: true }, "BadGenre"],
        format: ["TV", "NOPE"],
        season: "SUMMER",
        year: 2026,
        country: "JP",
        search: `  ${"y".repeat(MAX_SEARCH_CHARS + 10)}  `,
        isAdult: true,
        studio: "Mappa",
      }),
    ).toEqual({
      genre: ["Action"],
      format: ["TV"],
      season: "SUMMER",
      year: 2026,
      country: "JP",
      search: "y".repeat(MAX_SEARCH_CHARS),
      isAdult: true,
    });

    // Explicit false is meaningful and must survive the round trip.
    expect(normalizeFilters({ isAdult: false })).toEqual({ isAdult: false });
  });
});

describe("buildFilterHash", () => {
  test("is empty for no filters", () => {
    expect(buildFilterHash({})).toBe("");
  });

  test("ignores key order and list order", () => {
    const a = buildFilterHash({ genre: ["Action", "Comedy"], format: ["TV"] });
    const b = buildFilterHash({ format: ["TV"], genre: ["Comedy", "Action"] });
    expect(a).toBe(b);
  });

  test("distinguishes different filter sets", () => {
    expect(buildFilterHash({ genre: ["Action"] })).not.toBe(buildFilterHash({ genre: ["Drama"] }));
    expect(buildFilterHash({ isAdult: false })).not.toBe(buildFilterHash({ isAdult: true }));
    expect(buildFilterHash({ isAdult: false })).not.toBe(buildFilterHash({}));
  });

  test("encodes values so a comma cannot forge a second entry", () => {
    const hash = buildFilterHash({ search: "a,b" });
    expect(hash).toBe("search=a%2Cb");
  });

  test("distinguishes a year from its string form", () => {
    expect(buildFilterHash({ year: 2026 })).toBe("year=2026");
  });
});
