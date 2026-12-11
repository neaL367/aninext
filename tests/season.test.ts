import { describe, expect, test } from "bun:test";

import { getCurrentSeason } from "@/features/anime/lib/season";

const BANGKOK = 420;

describe("getCurrentSeason", () => {
  test("uses the visitor offset at a quarter boundary", () => {
    // 2026-03-31T20:00Z is still Q1 in UTC but already April in Bangkok.
    const instant = new Date(Date.UTC(2026, 2, 31, 20, 0, 0));

    expect(getCurrentSeason(0, instant)).toEqual({ season: "WINTER", seasonYear: 2026 });
    expect(getCurrentSeason(BANGKOK, instant)).toEqual({ season: "SPRING", seasonYear: 2026 });
  });

  test("crosses the year boundary in the visitor's zone", () => {
    // 2026-12-31T20:00Z is 2027-01-01 in Bangkok.
    const instant = new Date(Date.UTC(2026, 11, 31, 20, 0, 0));

    expect(getCurrentSeason(0, instant)).toEqual({ season: "FALL", seasonYear: 2026 });
    expect(getCurrentSeason(BANGKOK, instant)).toEqual({ season: "WINTER", seasonYear: 2027 });
  });
});
