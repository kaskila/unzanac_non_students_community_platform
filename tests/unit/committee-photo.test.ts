import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { committeePhoto } from "@/lib/committee-photo";

const base = { id: "abc123", slug: "catering", photoVersion: null, photoAlt: null };

describe("committeePhoto", () => {
  it("has no photo until one is uploaded", () => {
    expect(committeePhoto(base)).toBeNull();
  });

  it("uses the built-in choir photo, whose files exist", () => {
    const photo = committeePhoto({ ...base, slug: "music" })!;
    for (const part of `${photo.srcSet}, ${photo.avifSrcSet}`.split(", ")) {
      expect(existsSync(`public${part.split(" ")[0]}`), part).toBe(true);
    }
  });

  it("prefers an uploaded photo and its description", () => {
    const photo = committeePhoto({ ...base, slug: "music", photoVersion: "v1", photoAlt: "The choir" })!;
    expect(photo.src).toBe("/images/hero/abc123/v1-960.webp");
    expect(photo.alt).toBe("The choir");
  });
});
