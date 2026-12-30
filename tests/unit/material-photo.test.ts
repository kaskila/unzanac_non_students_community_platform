import { describe, expect, it } from "vitest";
import { eventPhoto, uploadedPhoto } from "@/lib/hero";
import { materialPhoto } from "@/lib/material-photo";

const base = { id: "abc123", photoVersion: null, photoAlt: null, photoAspect: null };

describe("materialPhoto", () => {
  it("has no picture until one is uploaded", () => {
    expect(materialPhoto(base)).toBeNull();
  });

  it("keeps the picture's own shape and offers small copies", () => {
    const photo = materialPhoto({ ...base, photoVersion: "v1", photoAlt: "Cover", photoAspect: 1.5 })!;
    expect([photo.width, photo.height, photo.alt]).toEqual([480, 720, "Cover"]);
    expect(photo.srcSet).toContain("/images/hero/abc123/v1-240.webp 240w");
    expect(photo.avifSrcSet).toContain("/images/hero/abc123/v1-240.avif 240w");
  });
});

describe("eventPhoto", () => {
  it("adds a small copy for the list, which announcements do not have", () => {
    expect(eventPhoto(base)).toBeNull();
    const item = { ...base, photoVersion: "v1", photoAlt: "Poster", photoAspect: 1.5 };
    expect(eventPhoto(item)).toMatchObject({ width: 960, height: 1440, alt: "Poster" });
    expect(eventPhoto(item)!.avifSrcSet).toContain("v1-240.avif 240w");
    expect(uploadedPhoto(item)!.avifSrcSet).not.toContain("240w");
  });
});
