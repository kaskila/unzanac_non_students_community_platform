import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { initials, leaderPhoto } from "@/lib/leaders";

describe("initials", () => {
  it.each([
    ["Shephard Liswaniso", "SL"],
    ["Mary Jane Banda", "MB"],
    ["Pr. Mwila", "M"],
    ["Moses", "M"],
  ])("%s → %s", (name, expected) => expect(initials(name)).toBe(expected));
});

describe("leaderPhoto", () => {
  const leader = { id: "abc", name: "Mary Banda", photoVersion: null };

  it("has no photo until one is uploaded", () => {
    expect(leaderPhoto(leader, "Shephard Liswaniso")).toBeNull();
  });

  it("uses the built-in portrait for the Rector, whose files exist", () => {
    const photo = leaderPhoto({ ...leader, name: "shephard liswaniso " }, "Shephard Liswaniso")!;
    for (const part of `${photo.srcSet}, ${photo.avifSrcSet}`.split(", ")) {
      expect(existsSync(`public${part.split(" ")[0]}`), part).toBe(true);
    }
  });

  it("prefers an uploaded photo", () => {
    expect(leaderPhoto({ ...leader, photoVersion: "v1" }, "Mary Banda")!.src).toBe("/images/hero/abc/v1-480.webp");
  });
});
