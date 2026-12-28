import { DEFAULT_HERO_PHOTOS, defaultHeroUrl, HERO_ASPECT, HERO_WIDTHS, heroImageUrl, heroSrcSet, type HeroFormat } from "@/lib/hero";

// Committee photos share the home photos' banner shape, sizes and URLs (src/lib/hero.ts).

export type CommitteePhotoSource = { id: string; slug: string; photoVersion: string | null; photoAlt: string | null };

/** Built-in home photos that already show a committee at work, used until an admin uploads one. */
const BUILT_IN: Record<string, string> = { music: "2-choir-orchestra" };

export function committeePhoto({ id, slug, photoVersion, photoAlt }: CommitteePhotoSource) {
  const size = { width: 960, height: 960 * HERO_ASPECT };
  if (photoVersion) {
    return {
      ...size,
      alt: photoAlt ?? "",
      src: heroImageUrl(id, photoVersion, 960),
      srcSet: heroSrcSet(id, photoVersion),
      avifSrcSet: heroSrcSet(id, photoVersion, "avif"),
    };
  }
  const builtIn = DEFAULT_HERO_PHOTOS.find((p) => p.name === BUILT_IN[slug]);
  if (!builtIn) return null;
  const srcSet = (format: HeroFormat) => HERO_WIDTHS.map((w) => `${defaultHeroUrl(builtIn.name, w, format)} ${w}w`).join(", ");
  return { ...size, alt: builtIn.alt, src: defaultHeroUrl(builtIn.name, 960), srcSet: srcSet("webp"), avifSrcSet: srcSet("avif") };
}
