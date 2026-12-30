import { describe, expect, it } from "vitest";
import { moreVideos, parseWatchView, watchHref } from "@/lib/watch-view";

describe("Media page view", () => {
  it("shows the latest videos with pictures by default", () => {
    expect(parseWatchView({})).toEqual({ category: null, titlesOnly: false, all: false });
  });

  it("ignores unknown and repeated values", () => {
    expect(parseWatchView({ category: "NOPE", view: "grid", all: "yes" })).toEqual({ category: null, titlesOnly: false, all: false });
    expect(parseWatchView({ category: ["YOUTH", "TEACHING"] }).category).toBeNull();
    expect(parseWatchView({ category: "toString" }).category).toBeNull();
  });

  it("suggests the same category first, never the current video", () => {
    const [a, b, c, d] = [
      { slug: "a", category: "YOUTH" },
      { slug: "b", category: "CHOIR_MUSIC" },
      { slug: "c", category: "TEACHING" },
      { slug: "d", category: "CHOIR_MUSIC" },
    ] as const;
    expect(moreVideos<{ slug: string; category: "YOUTH" | "CHOIR_MUSIC" | "TEACHING" }>([a, b, c, d], b, 2)).toEqual([d, a]);
    expect(moreVideos([b], b, 4)).toEqual([]);
  });

  it("builds links that read back as the same view", () => {
    expect(watchHref({ category: null, titlesOnly: false, all: false })).toBe("/watch#videos");
    const view = { category: "CHOIR_MUSIC", titlesOnly: true, all: true } as const;
    const url = new URL(watchHref(view), "https://example.org");
    expect(url.hash).toBe("#videos");
    expect(parseWatchView(Object.fromEntries(url.searchParams))).toEqual(view);
  });
});
