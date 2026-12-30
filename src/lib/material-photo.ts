import { heroImageUrl, type BannerPhoto, type HeroFormat } from "@/lib/hero";
import { PORTRAIT_WIDTHS } from "@/lib/leaders";

// The optional picture of a resource, such as a book cover (Admin → Resources → Picture).
// It is shown small, so it uses the same small copies as the leaders' portraits, and it is never cropped.
export const MATERIAL_PHOTO_WIDTHS = PORTRAIT_WIDTHS;

export type MaterialPhotoSource = { id: string; photoVersion: string | null; photoAlt: string | null; /** height / width */ photoAspect: number | null };

/** The uploaded picture, or null when the resource has none. */
export function materialPhoto({ id, photoVersion, photoAlt, photoAspect }: MaterialPhotoSource): BannerPhoto | null {
  if (!photoVersion) return null;
  const srcSet = (format: HeroFormat) => MATERIAL_PHOTO_WIDTHS.map((w) => `${heroImageUrl(id, photoVersion, w, format)} ${w}w`).join(", ");
  return {
    width: 480,
    height: Math.round(480 * (photoAspect ?? 1)),
    alt: photoAlt ?? "",
    src: heroImageUrl(id, photoVersion, 480),
    srcSet: srcSet("webp"),
    avifSrcSet: srcSet("avif"),
  };
}
