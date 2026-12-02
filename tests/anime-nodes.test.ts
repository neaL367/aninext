import { describe, expect, test } from "bun:test";

import { compact, compactEdges, compactRecommendations } from "@/features/anime/lib/anime-nodes";

describe("compact", () => {
  test("drops null and undefined entries", () => {
    expect(compact([1, null, 2, undefined, 3])).toEqual([1, 2, 3]);
  });

  test("preserves order", () => {
    expect(compact([3, null, 1, 2])).toEqual([3, 1, 2]);
  });

  test("treats a null payload as empty", () => {
    expect(compact(null)).toEqual([]);
    expect(compact(undefined)).toEqual([]);
  });

  test("keeps falsy-but-present values", () => {
    expect(compact([0, "", false, null])).toEqual([0, "", false]);
  });
});

describe("compactEdges", () => {
  test("drops an edge whose node was removed upstream", () => {
    const edges = [{ node: { id: 1 } }, null, { node: null }, { node: { id: 2 } }];
    expect(compactEdges(edges)).toEqual([{ node: { id: 1 } }, { node: { id: 2 } }]);
  });

  test("treats a missing node as absent", () => {
    expect(compactEdges([{ role: "MAIN" }, { node: { id: 9 } }])).toEqual([{ node: { id: 9 } }]);
  });

  test("handles a null connection", () => {
    expect(compactEdges(null)).toEqual([]);
  });
});

describe("compactRecommendations", () => {
  test("drops nodes that no longer point at readable media", () => {
    const nodes = [
      { mediaRecommendation: { id: 1 } },
      null,
      { mediaRecommendation: null },
      { mediaRecommendation: { id: 2 } },
    ];
    expect(compactRecommendations(nodes)).toEqual([
      { mediaRecommendation: { id: 1 } },
      { mediaRecommendation: { id: 2 } },
    ]);
  });

  test("handles a null connection", () => {
    expect(compactRecommendations(undefined)).toEqual([]);
  });
});
