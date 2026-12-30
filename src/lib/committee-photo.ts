import { BANNER_SIZE, DEFAULT_HERO_PHOTOS, defaultHeroUrl, HERO_WIDTHS, uploadedPhoto, type BannerPhoto, type HeroFormat } from "@/lib/hero";

// Committee photos share the home photos' banner shape, sizes and URLs (src/lib/hero.ts).

export type CommitteePhotoSource = { id: string; slug: string; photoVersion: string | null; photoAlt: string | null };

/** Built-in home photos that already show a committee at work, used until an admin uploads one. */
const BUILT_IN: Record<string, string> = { music: "2-choir-orchestra" };

export function committeePhoto(committee: CommitteePhotoSource): BannerPhoto | null {
  const uploaded = uploadedPhoto(committee);
  if (uploaded) return uploaded;
  const builtIn = DEFAULT_HERO_PHOTOS.find((p) => p.name === BUILT_IN[committee.slug]);
  if (!builtIn) return null;
  const srcSet = (format: HeroFormat) => HERO_WIDTHS.map((w) => `${defaultHeroUrl(builtIn.name, w, format)} ${w}w`).join(", ");
  return { ...BANNER_SIZE, alt: builtIn.alt, src: defaultHeroUrl(builtIn.name, 960), srcSet: srcSet("webp"), avifSrcSet: srcSet("avif") };
}
