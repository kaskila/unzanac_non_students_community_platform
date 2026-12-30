// Home page photo sizes. The browser picks one with srcset: 720px on a typical 2× phone (360px
// wide), 480px on 1× screens; 960/1440 for tablets and desktops.
export const HERO_WIDTHS = [480, 720, 960, 1440] as const;
/** Banner shape (height / width), like the mockup. */
export const HERO_ASPECT = 7 / 16;
export const HERO_QUALITY = 55; // WebP (fallback for older phones)
export const HERO_AVIF_QUALITY = 40; // AVIF: ~40% smaller than WebP at the same look on phones
export type HeroFormat = "avif" | "webp";
export type HeroWidth = (typeof HERO_WIDTHS)[number];

/** Storage key of one resized copy. `version` changes on every upload, so URLs can be cached forever. */
export function heroImageKey(slideId: string, version: string, width: number, format: HeroFormat = "webp"): string {
  return `hero/${slideId}/${version}-${width}.${format}`;
}

/** Public URL of one resized copy, served by /images/hero/[id]/[file]. */
export function heroImageUrl(slideId: string, version: string, width: number, format: HeroFormat = "webp"): string {
  return `/images/hero/${slideId}/${version}-${width}.${format}`;
}

export function heroSrcSet(slideId: string, version: string, format: HeroFormat = "webp", widths: readonly number[] = HERO_WIDTHS): string {
  return widths.map((w) => `${heroImageUrl(slideId, version, w, format)} ${w}w`).join(", ");
}

/** What <NearPicture> and the admin previews need to show a banner photo. */
export type BannerPhoto = { alt: string; src: string; srcSet: string; avifSrcSet: string; width: number; height: number };
export const BANNER_SIZE = { width: 960, height: 960 * HERO_ASPECT };

type PhotoFields = { id: string; photoVersion: string | null; photoAlt: string | null; /** height / width, when not a banner */ photoAspect?: number | null };

/** The uploaded photo of a committee or an announcement, or null when it has none. */
export function uploadedPhoto(item: PhotoFields, widths: readonly number[] = HERO_WIDTHS): BannerPhoto | null {
  if (!item.photoVersion) return null;
  return {
    width: BANNER_SIZE.width,
    height: Math.round(BANNER_SIZE.width * (item.photoAspect ?? HERO_ASPECT)),
    alt: item.photoAlt ?? "",
    src: heroImageUrl(item.id, item.photoVersion, 960),
    srcSet: heroSrcSet(item.id, item.photoVersion, "webp", widths),
    avifSrcSet: heroSrcSet(item.id, item.photoVersion, "avif", widths),
  };
}

/** Events also show their picture small, in the list of activities, so they keep a 240px copy. */
export const EVENT_PHOTO_WIDTHS = [240, ...HERO_WIDTHS] as const;
export const eventPhoto = (event: PhotoFields) => uploadedPhoto(event, EVENT_PHOTO_WIDTHS);

// ── Built-in photos (used until admins upload their own under Admin → Home photos) ──
// Originals live in assets/hero-photos/ (not served); `npm run hero` writes the banners to public/hero/.

export type DefaultHeroPhoto = { name: string; alt: string; /** crop focus, 0 = top, 1 = bottom */ focusY: number };

export const DEFAULT_HERO_PHOTOS: readonly DefaultHeroPhoto[] = [
  { name: "1-congregation-steps", alt: "Members of the UNZA congregation standing together on the church steps", focusY: 0.35 },
  { name: "2-choir-orchestra", alt: "The UNZANAC choir and orchestra performing in the church", focusY: 0.5 },
  { name: "3-sisters-group", alt: "A large group of sisters of the congregation in white blouses, gathered in front of a building", focusY: 0.55 },
  { name: "4-youth-gathering", alt: "Young people of the congregation smiling together at an outdoor youth gathering", focusY: 0.42 },
];

export function defaultHeroUrl(name: string, width: number, format: HeroFormat = "webp"): string {
  return `/hero/${name}-${width}.${format}`;
}

/** srcSet is WebP; avifSrcSet (when present) is offered first through <picture>. */
export type CarouselSlide = { id: string; alt: string; src: string; srcSet: string; avifSrcSet?: string };

export function defaultHeroSlides(): CarouselSlide[] {
  return DEFAULT_HERO_PHOTOS.map((p) => ({
    id: p.name,
    alt: p.alt,
    src: defaultHeroUrl(p.name, 960),
    srcSet: HERO_WIDTHS.map((w) => `${defaultHeroUrl(p.name, w)} ${w}w`).join(", "),
    avifSrcSet: HERO_WIDTHS.map((w) => `${defaultHeroUrl(p.name, w, "avif")} ${w}w`).join(", "),
  }));
}

// ── The photo beside the admin sign-in form ──
// The first built-in photo, whole instead of cropped to a banner. `npm run hero` writes public/hero/sign-in-<w>.
export const SIGN_IN_PHOTO = { name: "sign-in", source: "1-congregation-steps", width: 1684, height: 1140 } as const;
export const signInSrcSet = (format: HeroFormat) =>
  HERO_WIDTHS.map((w) => `/hero/${SIGN_IN_PHOTO.name}-${w}.${format} ${w}w`).join(", ");

// ── The Rector's portrait (welcome section) ──
// Original: assets/people/rector.png (1124×1399, transparent). `npm run hero` writes public/hero/rector-<w>.webp.
export const RECTOR_WIDTHS = [320, 480, 640] as const;
export const RECTOR_SIZE = { width: 1124, height: 1399 };
export const rectorSrcSet = (format: HeroFormat = "webp") =>
  RECTOR_WIDTHS.map((w) => `/hero/rector-${w}.${format} ${w}w`).join(", ");
